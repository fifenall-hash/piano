@echo off
title PIANO - 10-Finger Classical Rhythm Action
echo Starting local server on http://localhost:4174 ...
start "" http://localhost:4174
python -m http.server 4174
pause
