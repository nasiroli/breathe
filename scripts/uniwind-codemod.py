"""One-off codemod: convert screen StyleSheet.create styles to Uniwind className strings."""
import re, pathlib, sys

ROOT = pathlib.Path('/Users/nasiroli/Projects/Nasiroli/HomeCare/breathe')
FILES = sorted((ROOT / 'src/app').rglob('*.tsx'))

SP = {'xs':1,'sm':2,'md':4,'lg':6,'xl':8,'xxl':12,'xxxl':16}
RADIUS = {'sm':'rounded-xl','md':'rounded-[18px]','lg':'rounded-3xl','xl':'rounded-4xl','pill':'rounded-full'}
COLOR = {
 'colors.primarySoft':'primary-soft','colors.surfaceMuted':'surface-muted','colors.surfaceSoft':'surface-soft',
 'colors.surface':'surface','colors.primary':'primary','colors.background':'background','colors.accentSoft':'accent-soft',
 'colors.text':'foreground','colors.textSecondary':'foreground-secondary','colors.textMuted':'foreground-muted',
 'colors.onPrimary':'on-primary','colors.border':'border','colors.overlay':'overlay','colors.danger':'danger',
}
ALIGN = {'center':'center','flex-start':'start','flex-end':'end','stretch':'stretch','space-between':'between','space-around':'around'}
SIDE = {'marginTop':'mt','marginBottom':'mb','marginLeft':'ml','marginRight':'mr','paddingTop':'pt','paddingBottom':'pb','paddingLeft':'pl','paddingRight':'pr','paddingHorizontal':'px','paddingVertical':'py','padding':'p','gap':'gap','width':'w','height':'h','minWidth':'min-w','minHeight':'min-h','maxWidth':'max-w','maxHeight':'max-h','top':'top','right':'right','bottom':'bottom','left':'left'}
SCALE_PROPS = set(SIDE) | {'borderRadius','fontSize','lineHeight','letterSpacing','opacity'}

def spacing(v):
    v = v.strip()
    if v.startswith('spacing.'):
        return SP[v.split('.')[1]]
    if re.fullmatch(r'-?\d+(\.\d+)?', v):
        n = float(v)
        s = n / 4
        if s.is_integer() and 0 <= s <= 24:
            return str(int(s))
        return None
    return None

def convert(prop, val):
    val = val.strip()
    if prop in SIDE:
        s = spacing(val)
        if s is not None:
            return f'{SIDE[prop]}-{s}'
        if prop in ('width','height','minWidth','minHeight','maxWidth','maxHeight','padding','paddingHorizontal','paddingVertical','marginTop','marginBottom','gap','top','right','bottom','left') and val in ("'100%'", "'50%'"):
            pct = val.strip("'").replace('%','')
            return f'{SIDE[prop]}-{pct}/100'
        return None
    mapping = {
      'flex': {'1':'flex-1'},
      'flexDirection': {'\'row\'':'flex-row','\'column\'':'flex-col'},
      'flexWrap': {'\'wrap\'':'flex-wrap'},
      'flexShrink': {'1':'shrink'},
      'alignItems': {f"'{k}'":f'items-{v}' for k,v in ALIGN.items()},
      'justifyContent': {f"'{k}'":f'justify-{v}' for k,v in ALIGN.items()},
      'alignSelf': {f"'{k}'":f'self-{v}' for k,v in ALIGN.items()},
      'overflow': {'\'hidden\'':'overflow-hidden'},
      'position': {'\'absolute\'':'absolute','\'relative\'':'relative'},
      'textAlign': {"'center'":'text-center',"'left'":'text-left',"'right'":'text-right'},
      'fontWeight': {"'400'":'font-normal',"'600'":'font-semibold','400':'font-normal','600':'font-semibold'},
      'fontFamily': {"'ui-serif'":'font-serif'},
      'borderRadius': dict((f'radius.{k}', v) for k,v in RADIUS.items()),
      'opacity': {'0.9':'opacity-90','0.85':'opacity-85','0.55':'opacity-55','0.8':'opacity-80'},
      'letterSpacing': {'0':'tracking-normal','1.4':'tracking-[1.4px]','2':'tracking-[2px]','-0.4':'tracking-[-0.4px]','0.8':'tracking-[0.8px]'},
    }
    if prop == 'borderRadius':
        if val in mapping['borderRadius']: return mapping['borderRadius'][val]
        s = spacing(val)
        return f'rounded-[{val}px]' if val.isdigit() else None
    if prop == 'fontSize':
        return f'text-[{val}px]' if val.isdigit() else None
    if prop == 'lineHeight':
        return f'leading-[{val}px]' if val.isdigit() else None
    if prop == 'backgroundColor' and val in COLOR:
        return f'bg-{COLOR[val]}'
    if prop == 'backgroundColor' and val == "'transparent'":
        return 'bg-transparent'
    if prop == 'color':
        if val in COLOR:
            return None if COLOR[val] == 'foreground' else f'text-{COLOR[val]}'
        return None
    if prop in mapping:
        return mapping[prop].get(val)
    return None

def parse_obj(body):
    parts, buf, depth = [], '', 0
    for ch in body:
        if ch == '{': depth += 1
        if ch == '}': depth -= 1
        if ch == ',' and depth == 0:
            parts.append(buf.strip()); buf = ''
        else:
            buf += ch
    if buf.strip(): parts.append(buf.strip())
    entries = []
    for p in parts:
        if ':' not in p: continue
        prop, val = p.split(':', 1)
        entries.append((prop.strip(), val.strip()))
    return entries

def obj_to_classes(body):
    classes, rest = [], []
    for prop, val in parse_obj(body):
        c = convert(prop, val)
        if c: classes.append(c)
        else: rest.append(f'{prop}: {val}')
    return ' '.join(dict.fromkeys(classes)), rest

for path in FILES:
    text = path.read_text()
    if 'StyleSheet.create' not in text: continue
    m = re.search(r'const styles = StyleSheet\.create\(\{(.*?)\n\}\);', text, re.S)
    if not m:
        print('SKIP (block format)', path); continue
    block = m.group(0)
    style_map, fallbacks = {}, {}
    for line in m.group(1).strip().splitlines():
        lm = re.match(r'\s*(\w+): \{(.*)\},?\s*$', line)
        if not lm:
            print('SKIP (entry)', path, line[:80]); continue
        key, body = lm.group(1), lm.group(2)
        classes, rest = obj_to_classes(body)
        style_map[key] = classes
        if rest: fallbacks[key] = '{ ' + ', '.join(rest) + ' }'
    if len(style_map) != len(re.findall(r'^\s*(\w+): \{', m.group(1), re.M)):
        print('SKIP (incomplete parse)', path); continue

    # Replace style={styles.X} and style={[styles.X, {...}]}
    def simple(m):
        key = m.group(1)
        extra = f' style={{{fallbacks[key]}}}' if key in fallbacks else ''
        return f'className="{{{style_map[key]}}}"{extra}'
    def simple(m):
        key = m.group(1)
        extra = ''
        if key in fallbacks:
            extra = ' style={' + fallbacks[key] + '}'
        return 'className="' + style_map[key] + '"' + extra
    text = re.sub(r'style=\{styles\.(\w+)\}', simple, text)

    def array(m):
        key, inline = m.group(1), m.group(2)
        classes, rest = obj_to_classes(inline)
        fb = fallbacks.get(key, '')
        if rest:
            allrest = (fb.rstrip(' }') + ', ' + ', '.join(rest) + ' }') if fb else '{ ' + ', '.join(rest) + ' }'
        else:
            allrest = fb
        cn_needed = classes and style_map[key]
        if cn_needed:
            out = f'className={{cn("{style_map[key]}", "{classes}")}}'
        elif classes:
            out = f'className="{classes}"'
        else:
            out = f'className="{style_map[key]}"'
        if allrest: out += f' style={{{allrest}}}'
        return out
    text = re.sub(r'style=\{\[styles\.(\w+), \{(.*?)\}\]\}', array, text)

    # Standalone inline style objects -> className when fully convertible
    def standalone(m):
        inline = m.group(1)
        classes, rest = obj_to_classes(inline)
        if classes and not rest and len(inline) < 300:
            return f'className="{classes}"'
        return m.group(0)
    text = re.sub(r'style=\{\{(.*?)\}\}', standalone, text, flags=re.S)

    # Replace styles block
    lines = '\n'.join(f"  {k}: '{v}'," for k, v in style_map.items())
    text = text.replace(block, 'const styles = {\n' + lines + '\n} as const;')
    # Remove StyleSheet import
    text = re.sub(r'import \{([^}]*)\bStyleSheet\b,?([^}]*)\} from \'react-native\';', lambda m: "import {" + (m.group(1)+m.group(2)).strip().strip(',').strip() + "} from 'react-native';", text)
    # Prune useTheme destructuring
    def prune(m):
        names = [n.strip() for n in m.group(1).split(',') if n.strip()]
        kept = [n for n in names if re.search(r'\b' + re.escape(n) + r'\.', text[m.end():]) or re.search(r'\b' + re.escape(n) + r'\b', text[:m.start()])]
        if not kept: return ''
        if kept == ['colors']:
            return 'const colors = useColors();'
        return f"const {{ {', '.join(kept)} }} = useTheme();"
    text = re.sub(r'const \{ ([^}]*?) \} = useTheme\(\);', prune, text)
    if 'useColors()' in text:
        text = re.sub(r"import \{ useTheme \} from '@/theme';", "import { useColors } from '@/theme';", text)
    elif 'useTheme()' not in text:
        text = re.sub(r"import \{ useTheme \} from '@/theme';\n", '', text)
    if 'cn(' in text and "from '@/utils/cn'" not in text:
        # add import after last import line
        idx = text.rfind("import ")
        end = text.find('\n', idx)
        text = text[:end+1] + "import { cn } from '@/utils/cn';\n" + text[end+1:]
    path.write_text(text)
    print('OK', path.relative_to(ROOT), len(style_map), 'entries')
