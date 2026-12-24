# Style sheet and anchor guide

## Three concepts, one winner
1. **Snow globe on a desk.** Lovely object, but the glass frame steals a third of a phone screen and fights the 9:16 crop.
2. **Stamp album.** Strong graphic look, but flat: accessories read as stickers, not as things worn.
3. **بغداد لو تثلج (chosen).** A shanasheel alley, the Tigris, a palm grove under snow. Nobody else's snowman stands there, and it turns the card into a small story people here recognise. The drawer itself is a snowbank that collects falling snow.

## Look: soft toy, between 2D and 3D
One painter (`P` in `src/art/paint.ts`) gives every piece the same light: warm key from the upper left, feathered core shadow lower right, thin bounce light on the shaded edge, contact shadow beneath. Shade keeps its hue (deeper, slightly cooler), never grey. Backdrops add lens softness with distance. No outlines, no emoji, no borrowed characters.

| Token | Value | Use |
| --- | --- | --- |
| Frost | `#BCE6F5` | Sky, ice |
| Pine | `#183E3B` | Text, enamel street plate |
| Cream | `#FFF7E8` | Text on dark, paper |
| Cranberry | `#C93F42` | The one action colour |
| Gold | `#F6CA70` | Light, secondary action |

Type: Marhey for the interface. Five display faces for cards. Radii are uneven on purpose (hand-cut paper).

## Anchors
Ground is `y = 0`, up is negative (`BODY` in `src/art/man.ts`).

- `head` is drawn in a 112-unit head space: brim line `y = -62`, eyes `-14`, nose `12`, mouth `46`.
- `neck {y, w}` carries scarves, collars and chains. `sh {y, w}` starts the arms and sleeves. `wear` lists the balls an outfit covers, `hem` how far down.
- `HOLD_AT` says where a hand grips each item. `HEADP` holds pivot and grab circle for pieces that can be moved.
- Tree snap points come from `slots(shape)`; `follow()` carries ornaments when the tree moves or changes size.
