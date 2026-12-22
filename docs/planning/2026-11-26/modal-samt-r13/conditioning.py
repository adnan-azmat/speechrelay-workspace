"""Incremental form of the accepted causal SAMT conditioning calculation."""

import numpy as np


class Conditioning:
    def __init__(self, reference, soft_masks, center):
        self.ref = reference
        self.soft_masks = soft_masks
        self.center = center
        self.frames = 0
        self.solo_sum = np.zeros((8, 704), np.float64)
        self.residual_sum = np.zeros((8, 704), np.float64)
        self.solo_weight = np.zeros(8, np.float64)
        self.active_weight = np.zeros(8, np.float64)
        self.overlap_weight = np.zeros(8, np.float64)
        self.probability_tail = np.empty((0, 8), np.float32)
        self.confident_before_tail = np.zeros(8, np.int32)

    def append(self, probability, features):
        assert len(probability) == len(features) > 0
        ref = self.ref
        centered = features - self.center[None]
        solo, overlap = ref._solo_weights(probability)
        solo_sum = self.solo_sum + np.cumsum(solo[:, :, None] * centered[:, None, :], axis=0)
        solo_weight = self.solo_weight + np.cumsum(solo, axis=0)
        solo_mean = (solo_sum / (solo_weight[..., None] + ref.EPS)).astype(np.float32)
        solo_conf = (solo_weight / (solo_weight + ref.KAPPA)).astype(np.float32)
        prior_mean = np.concatenate((
            (self.solo_sum / (self.solo_weight[:, None] + ref.EPS)).astype(np.float32)[None],
            solo_mean[:-1],
        ))
        prior_conf = np.concatenate((
            (self.solo_weight / (self.solo_weight + ref.KAPPA)).astype(np.float32)[None],
            solo_conf[:-1],
        ))
        unit = ref._unit(prior_mean)
        residual = np.empty((len(probability), 8, 704), np.float32)
        for start, end in ref.BLOCKS:
            coef = np.einsum("ld,ljd->lj", centered[:, start:end], unit[:, :, start:end])
            component = (probability * prior_conf * coef)[..., None] * unit[:, :, start:end]
            residual[:, :, start:end] = centered[:, None, start:end] - (
                component.sum(axis=1, keepdims=True) - component
            )
        residual_sum = self.residual_sum + np.cumsum(
            solo[:, :, None] * centered[:, None, :] + overlap[:, :, None] * residual, axis=0
        )
        active_weight = self.active_weight + np.cumsum(probability, axis=0)
        overlap_weight = self.overlap_weight + np.cumsum(overlap, axis=0)

        soft_mean = (residual_sum / (active_weight[..., None] + ref.EPS)).astype(np.float32)
        mean = solo_conf[..., None] * solo_mean + (1 - solo_conf[..., None]) * soft_mean
        mass = probability.sum(axis=1, keepdims=True) - probability
        interfering = (
            np.einsum("lj,ljd->ld", probability, mean)[:, None] - probability[..., None] * mean
        ) / (mass[..., None] + ref.EPS)
        cos_main = ref._cos_blocks(centered[:, None], mean)
        weighted = cos_main * probability[..., None]
        order = np.argsort(-weighted, axis=1)
        cos_other = np.where(
            order[:, :1] == np.arange(8)[None, :, None],
            np.take_along_axis(weighted, order[:, 1:2], 1),
            np.take_along_axis(weighted, order[:, :1], 1),
        )
        scales = np.concatenate((
            cos_main, cos_other, ref._cos_blocks(residual, mean),
            ref._cos_blocks(mean, interfering)[..., 1:2], solo_conf[..., None],
            (active_weight / (active_weight + ref.KAPPA))[..., None],
            (overlap_weight / (overlap_weight + ref.KAPPA))[..., None],
            probability[..., None], np.minimum(mass, 1.0)[..., None],
        ), axis=-1)
        rows = np.concatenate((mean, interfering.astype(np.float32), scales.astype(np.float32)), axis=-1)
        self.solo_sum, self.solo_weight = solo_sum[-1].copy(), solo_weight[-1].copy()
        self.residual_sum = residual_sum[-1].copy()
        self.active_weight, self.overlap_weight = active_weight[-1].copy(), overlap_weight[-1].copy()

        tail_count = len(self.probability_tail)
        window = np.concatenate((self.probability_tail, probability))
        limits = np.asarray(((0, 0, tail_count), (0, tail_count, len(window))))
        activity = self.soft_masks(
            window, arr=limits, counts=None, mode="arm4_composite",
            l_min=6, p_floor=0.20, p_boost_min=0.55, p_hangover=0.25,
            init_cum_conf=self.confident_before_tail,
        )[tail_count:]
        self.confident_before_tail += (window[:-2] >= 0.5).sum(axis=0, dtype=np.int32)
        self.probability_tail = window[-2:]
        self.frames += len(probability)
        return rows.transpose(1, 0, 2), activity
