class E:
    def __init__(s, p): s.p = p; s.t = open(p).read()
    def r(s, a, b): assert s.t.count(a) == 1, (s.t.count(a), a[:70]); s.t = s.t.replace(a, b); return s
    def d(s, trecho, novo):
        assert s.t.count(trecho) == 1, (s.t.count(trecho), trecho[:70]); i = s.t.index(trecho); j = s.t.index('\n', i) + 1; s.t = s.t[:j] + ''.join('    ' + l.strip() + '\n' for l in novo.strip().split('\n')) + s.t[j:]; return s
    def fim(s): open(s.p, 'w').write(s.t)
