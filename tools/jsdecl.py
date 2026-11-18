# Top-level declarations of a classic script, found with a small JS-aware scanner (strings, templates, comments, regex).
# Used by build.py to (1) list the engine's global bindings, so a place can be unloaded and the engine put back as it was
# before any place ran, and (2) turn each place file's top-level const/let into var, so the same place file can run again
# later in the same page (a second `const CP` would be a SyntaxError).
import re
KW = re.compile(r'(const|let|var|async\s+function\*?|function\*?|class)\b')
ID = re.compile(r'[A-Za-z_$][A-Za-z0-9_$]*')
REGEX_PREV = set('(,=:[!&|?{};+-*%<>~^') | {''}

def scan(src):
    """[(pos, keyword)] for every declaration keyword at column 0 at the top level (not in a block, string or template)."""
    i, n, out = 0, len(src), []
    st = [['code', 0]]                    # stack of contexts: ['code', bracketDepth] or ['tpl']
    prev = ''                             # last significant code char, to tell a regex from a division
    while i < n:
        top = st[-1]
        if top[0] == 'tpl':
            c = src[i]
            if c == '\\': i += 2; continue
            if c == '`': st.pop(); i += 1; prev = 'a'; continue
            if src.startswith('${', i): st.append(['code', 0]); i += 2; prev = '('; continue
            i += 1; continue
        c = src[i]
        if c == '/' and src.startswith('//', i): j = src.find('\n', i); i = n if j < 0 else j; continue
        if c == '/' and src.startswith('/*', i): j = src.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if c in '"\'':
            j = i + 1
            while j < n and src[j] != c and src[j] != '\n': j += 2 if src[j] == '\\' else 1
            i = j + 1; prev = 'a'; continue
        if c == '`': st.append(['tpl']); i += 1; continue
        if c == '/' and prev in REGEX_PREV:
            j, cls = i + 1, False
            while j < n:
                ch = src[j]
                if ch == '\\': j += 2; continue
                if ch == '[': cls = True
                elif ch == ']': cls = False
                elif (ch == '/' and not cls) or ch == '\n': break
                j += 1
            i = j + 1
            while i < n and src[i].isalpha(): i += 1
            prev = 'a'; continue
        if len(st) == 1 and top[1] == 0 and (i == 0 or src[i - 1] == '\n'):
            m = KW.match(src, i)
            if m: out.append((i, m.group(1)))
        if c in '([{': top[1] += 1
        elif c in ')]}':
            if c == '}' and top[1] == 0 and len(st) > 1: st.pop(); i += 1; prev = 'a'; continue   # end of ${ ... }
            top[1] -= 1
        if not c.isspace(): prev = 'a' if (c.isalnum() or c in '_$') else c
        i += 1
    assert len(st) == 1 and st[0][1] == 0, ('unbalanced scan', st)
    return out

def declarators(src, pos, kw):
    """Names declared by the statement that starts at pos with keyword kw (simple identifiers only)."""
    j = pos + len(kw)
    if not kw in ('const', 'let', 'var'):
        m = ID.search(src, j); return [m.group(0)] if m else []
    names, depth, i, n, expect = [], 0, j, len(src), True
    while i < n:
        c = src[i]
        if expect and not c.isspace():
            m = ID.match(src, i); expect = False
            if m and depth == 0: names.append(m.group(0)); i = m.end(); continue
        if c in '"\'':
            k = i + 1
            while k < n and src[k] != c: k += 2 if src[k] == '\\' else 1
            i = k + 1; continue
        if c == '`':
            k, d = i + 1, 0
            while k < n:
                if src[k] == '\\': k += 2; continue
                if src.startswith('${', k): d += 1; k += 2; continue
                if src[k] == '}' and d: d -= 1; k += 1; continue
                if src[k] == '`' and not d: break
                k += 1
            i = k + 1; continue
        if c == '/' and src.startswith('//', i): i = src.find('\n', i); continue
        if c in '([{': depth += 1
        elif c in ')]}': depth -= 1
        elif c == ',' and depth == 0: expect = True
        elif c == ';' and depth == 0: break
        elif c == '\n' and depth == 0 and i + 1 < n and not src[i + 1].isspace() and src[i + 1] not in '.?:+-*/|&,)]}': break
        i += 1
    return names

def top_level(src):
    """[(pos, keyword, [names])] for the script's top-level declarations."""
    return [(p, k, declarators(src, p, k)) for p, k in scan(src)]

if __name__ == '__main__':
    import sys
    for f in sys.argv[1:]:
        s = open(f, encoding='utf-8').read(); d = top_level(s)
        print(f, len(d), ' '.join(f"{k.split()[0][:3]}:{','.join(nm)}" for _, k, nm in d)[:1500])
