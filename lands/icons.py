"""Picks the used pictures out of @iconify-json/fluent-emoji-flat (MIT): python3 -I icons.py <icons.json>"""
import json, re, sys, pathlib
R = pathlib.Path(__file__).parent / 'src'; d = json.load(open(sys.argv[1])); s = ''.join((R / f).read_text() for f in ('engine.js', 'game.js', 'view.js'))
own = {  # drawn for this game
 'x-plank': ''.join(f'<path fill="{b}" d="M{x} {y}l20-5 5 3-20 6z"/><path fill="{c}" d="M{x} {y}l5 4v4l-5-4zM{x+5} {y+4}l20-6v4l-20 6z"/>' for x, y, b, c in [(3, 21, '#e2a765', '#b87a3d'), (3, 15, '#efba7a', '#c98a4a'), (3, 9, '#f7cb90', '#d99a55')]),
 'x-flour': '<path fill="#f3e6cd" d="M9 9c-4 6-5 12-4 18 6 3 16 3 22 0 1-6 0-12-4-18z"/><path fill="#d9c39b" d="M9 9c4 2 10 2 14 0l2-6c-5 2-13 2-18 0z"/><path fill="#b5653a" d="M8 8h16v3H8z"/><path fill="#e0a23a" d="M16 15l3 4-3 5-3-5z"/>',
 'x-fabric': '<rect x="4" y="6" width="24" height="9" rx="4.5" fill="#4a9fd8"/><circle cx="8" cy="10.500" r="4.500" fill="#d6effc"/><circle cx="8" cy="10.500" r="2" fill="#b5743a"/><path fill="#7fc4e8" d="M10 15h18v12l-4-2-5 2-5-2-4 2z"/><path fill="#fff" d="M10 18h18v2H10z"/>',
 'x-cotton': '<path stroke="#6b8f3a" stroke-width="3" stroke-linecap="round" d="M16 20v9"/><path fill="#7fae45" d="M16 24c-7 0-10-3-11-7 6 0 10 2 11 7zm0 0c7 0 10-3 11-7-6 0-10 2-11 7z"/><g fill="#fff" stroke="#c9d6e8"><circle cx="11" cy="13" r="6"/><circle cx="21" cy="13" r="6"/><circle cx="16" cy="8" r="6"/><circle cx="16" cy="15" r="5"/></g>',
 'x-coal': '<path fill="#2d3038" d="M4 20l4-10 9-5 8 5 4 10-6 7H9z"/><path fill="#555b69" d="M8 10l9-5 1 8-7 3z"/><path fill="#40454f" d="M18 13l7-3 4 10-9 1z"/>',
 'x-iron': '<path fill="#8f5238" d="M4 21l4-11 10-5 8 6 3 10-7 6H9z"/><path fill="#c98260" d="M8 10l10-5 1 8-8 3z"/><path fill="#ffb08a" d="M20 15l4 1-1 4-4-1zM10 19l4 1-1 3-4-1z"/>',
}
for n, a, b, c in [('gold', '#ffcf33', '#ffe682', '#d99a00'), ('silver', '#c3ccd8', '#edf2f8', '#8c98a8'), ('copper', '#e08a4a', '#f7b27d', '#a85a25'), ('steel', '#7f93a8', '#b5c5d6', '#546678'), ('titan', '#a9b4e0', '#dbe1fa', '#7680b5')]:
    own['x-' + n] = ''.join(f'<path fill="{b}" d="M{x+3} {y}h9l2 3H{x+1}z"/><path fill="{a}" d="M{x+1} {y+3}h13l2 6H{x-1}z"/><path fill="{c}" d="M{x-1} {y+8}h17v2H{x-1}z"/>' for x, y in [(9, 6), (2, 17), (17, 17)]).replace('H1z', 'H1z')
used = sorted({w for w in re.findall(r"'([a-z0-9-]+)'", s) if w in d['icons'] or w in own}); out = {}
for w in used: b = own.get(w) or d['icons'][w]['body']; out[w] = re.sub(r'(id="|url\(#|href="#)', r'\1ID_', b)
out = {k: b for k, b in out.items()}; (R / 'icons.js').write_text('// Fluent Emoji Flat by Microsoft, MIT License; x- pictures are our own\nconst ICONS = ' + json.dumps(out, separators=(',', ':')) + ';\n'); print(len(out), 'pictures', sum(map(len, out.values())) // 1024, 'KB')
