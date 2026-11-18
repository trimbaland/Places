def stmt_end(s, i):
    """end index (exclusive) of the JS statement starting at i"""
    d, j, n = 0, i, len(s); head = s[i:i+4]
    while j < n:
        c = s[j]
        if c in '"\'`':
            q = c; j += 1
            while j < n and s[j] != q: j += 2 if s[j] == '\\' else 1
            j += 1; continue
        if c in '([{': d += 1
        elif c in ')]}':
            d -= 1
            if d == 0 and c == '}' and (head.startswith('{') or head.startswith('for') or head.startswith('if')):
                k = j + 1
                while k < n and s[k] in ' \t': k += 1
                if not s.startswith('else', k): return j + 1
        elif c == ';' and d == 0: return j + 1
        j += 1
    raise ValueError('no end')
def cut(s, start, count=1):
    for _ in range(count):
        i = s.index(start); e = stmt_end(s, i)
        while e < len(s) and s[e] in ' \t': e += 1
        if e < len(s) and s[e] == '\n' and (i == 0 or s[i-1] in ' \t\n'):
            # remove the whole line if it is now empty
            ls = s.rfind('\n', 0, i) + 1
            if s[ls:i].strip() == '': i = ls; e += 1
        s = s[:i] + s[e:]
    return s
