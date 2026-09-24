#!/bin/bash
# Serve the four built sites locally: www 4101, docs 4102, play 4103, control 4104.
R=/home3/adnan/repos/SpeechRelay
L=$(dirname "$0")/logs
(cd $R/speechrelay-www && exec pnpm exec next start -p 4101) > $L/serve-www.log 2>&1 &
(cd $R/speechrelay-docs && exec pnpm exec next start -p 4102) > $L/serve-docs.log 2>&1 &
(cd $R/speechrelay-play && exec pnpm exec next start -p 4103) > $L/serve-play.log 2>&1 &
(cd $R/speechrelay-control && DATABASE_URL=postgresql://replace-me exec pnpm exec next start -p 4104) > $L/serve-control.log 2>&1 &
wait
