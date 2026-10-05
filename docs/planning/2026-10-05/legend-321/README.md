# #321: the open-word legend waits for an open word

speechrelay-play `9ee80ed`, fixture evidence (Chromium against the e2e fake
socket, the production build served locally). The served HEAT4 engine sends
`open_word: ""` on every partial (#320, 0 of 903 live partials), so the
HEAT4 case below is that engine's real input; no live session was needed.

| file | state |
| --- | --- |
| `heat4-no-open-word-{375,768,1440}.png` | two speakers' words, no open word: no legend |
| `dicon-open-word-{375,768,1440}.png` | then an open word (`ship`), as the `dicon` rollback sends: the legend appears under the transcript |
| `keyboard-1440.txt` | 25 Tab presses from the page top during the session: the legend adds no stop; every stop shows the 3 px focus ring |
| `keyboard-finish-1440.png` | focus on Finish session |

Falsified: with the condition back to `active` alone, the e2e test fails at
its first assertion (legend present before any open word).
