# The four pictures on the map cards, taken in the game itself. A dev server must run on 5199.
set -e; T=/tmp/cards; mkdir -p $T; export BARE=1 TIER=2 W=1200 H=750 N=4 WAIT=7000
node tools/play/look.mjs city $T/city.png 1700,1640,1.25 & node tools/play/look.mjs school $T/school.png 1240,1290,1.7 & wait
node tools/play/look.mjs eid $T/eid.png 1700,1330,1.75 & node tools/play/look.mjs snowy $T/snowy.png 1260,1330,1.7 & wait
python3 - <<'P'
from PIL import Image, ImageEnhance
for m in ('city','school','eid','snowy'):
  i=Image.open(f'/tmp/cards/{m}.png').convert('RGB').resize((480,300),Image.LANCZOS); i=ImageEnhance.Brightness(i).enhance(1.0 if m=='school' else 1.12); i.save(f'public/town/{m}/card.webp',quality=80,method=6)
P
