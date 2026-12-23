// Baked light v2: the light simulator (see docs/BAKED_LIGHT.md). A BVH, a radiosity cache on a grid of small surface cells, then a final
// gather at every vertex and lightmap texel. Every light is carried separately (sky RGB, an even ambient, each lamp, each sun direction), so
// one pass of rays serves them all. Built by bake.py: g++ -O3 -march=native -ffast-math -fopenmp -shared -fPIC
#include <algorithm>
#include <cmath>
#include <cstdint>
#include <cstring>
#include <unordered_map>
#include <vector>
#include <omp.h>
#include <immintrin.h>
using namespace std; typedef float f; struct V { f x, y, z; };
static inline V operator+(V a, V b) { return { a.x + b.x, a.y + b.y, a.z + b.z }; } static inline V operator-(V a, V b) { return { a.x - b.x, a.y - b.y, a.z - b.z }; }
static inline V operator*(V a, f k) { return { a.x * k, a.y * k, a.z * k }; } static inline f dot(V a, V b) { return a.x * b.x + a.y * b.y + a.z * b.z; }
static inline V cross(V a, V b) { return { a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x }; } static inline f len(V a) { return sqrtf(dot(a, a)); } static inline V norm(V a) { f l = len(a); return l > 1e-12f ? a * (1 / l) : V{ 0, 1, 0 }; }
struct Rng { uint32_t s; Rng(uint32_t a) { s = a * 2654435761u ^ 0x9E3779B9u; if (!s) s = 1; next(); next(); } uint32_t next() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return s; } f u() { return (next() >> 8) * (1.f / 16777216.f); } };
struct Node { f lo[3]; int32_t a; f hi[3]; int32_t n; };   // n > 0: leaf of n triangles from a; else children a, a + 1
struct Tri { V p, e1, e2; int32_t id; };
static vector<Tri> T; static vector<Node> N; static vector<V> GN; static vector<f> ALB, PASS; static vector<uint8_t> DS; static int NT;
static const f PI = 3.14159265f;
extern "C" void build(int nt, const f* p, const f* a) {
  NT = nt; vector<Tri> S(nt); GN.resize(nt); ALB.resize(nt * 3); PASS.resize(nt); DS.resize(nt); vector<V> c(nt), lo(nt), hi(nt); vector<int> id(nt);
  for (int i = 0; i < nt; i++) { V q[3]; memcpy(q, p + i * 9, 36); S[i] = { q[0], q[1] - q[0], q[2] - q[0], i }; GN[i] = norm(cross(S[i].e1, S[i].e2)); for (int k = 0; k < 3; k++) ALB[i * 3 + k] = a[i * 4 + k]; f w = a[i * 4 + 3]; DS[i] = w >= 1.5f; PASS[i] = DS[i] ? w - 2 : w;
    lo[i] = { min(q[0].x, min(q[1].x, q[2].x)), min(q[0].y, min(q[1].y, q[2].y)), min(q[0].z, min(q[1].z, q[2].z)) }; hi[i] = { max(q[0].x, max(q[1].x, q[2].x)), max(q[0].y, max(q[1].y, q[2].y)), max(q[0].z, max(q[1].z, q[2].z)) }; c[i] = (lo[i] + hi[i]) * .5f; id[i] = i; }
  N.clear(); N.reserve(nt * 2 + 2); N.push_back({}); struct Job { int n, a, b; }; vector<Job> st{ { 0, 0, nt } };
  auto G = [](V& v, int k) -> f& { return (&v.x)[k]; };
  while (!st.empty()) { Job J = st.back(); st.pop_back(); f L[3] = { 1e9, 1e9, 1e9 }, H[3] = { -1e9, -1e9, -1e9 }, cl[3] = { 1e9, 1e9, 1e9 }, ch[3] = { -1e9, -1e9, -1e9 };
    for (int i = J.a; i < J.b; i++) for (int k = 0; k < 3; k++) { int t = id[i]; L[k] = min(L[k], G(lo[t], k)); H[k] = max(H[k], G(hi[t], k)); cl[k] = min(cl[k], G(c[t], k)); ch[k] = max(ch[k], G(c[t], k)); }
    Node& n = N[J.n]; for (int k = 0; k < 3; k++) { n.lo[k] = L[k]; n.hi[k] = H[k]; } int cnt = J.b - J.a; if (cnt <= 3) { n.a = J.a; n.n = cnt; continue; }
    f bc = 1e30f; int bk = -1, bs = 0; const int B = 16;
    for (int k = 0; k < 3; k++) { f w = ch[k] - cl[k]; if (w < 1e-7f) continue; struct Bin { f l[3], h[3]; int n; } b[B]; for (auto& q : b) { q.n = 0; for (int m = 0; m < 3; m++) { q.l[m] = 1e9; q.h[m] = -1e9; } } f s = B * .9999f / w;
      for (int i = J.a; i < J.b; i++) { int t = id[i]; auto& q = b[(int)((G(c[t], k) - cl[k]) * s)]; q.n++; for (int m = 0; m < 3; m++) { q.l[m] = min(q.l[m], G(lo[t], m)); q.h[m] = max(q.h[m], G(hi[t], m)); } }
      f ra[B]; int rn[B]; f l[3] = { 1e9, 1e9, 1e9 }, h[3] = { -1e9, -1e9, -1e9 }; int m0 = 0; auto ar = [](f* l, f* h) { f x = h[0] - l[0], y = h[1] - l[1], z = h[2] - l[2]; return x < 0 ? 0.f : x * y + y * z + z * x; };
      for (int i = B - 1; i > 0; i--) { for (int m = 0; m < 3; m++) { l[m] = min(l[m], b[i].l[m]); h[m] = max(h[m], b[i].h[m]); } m0 += b[i].n; ra[i] = ar(l, h); rn[i] = m0; }
      for (int m = 0; m < 3; m++) { l[m] = 1e9; h[m] = -1e9; } m0 = 0; for (int i = 0; i < B - 1; i++) { for (int m = 0; m < 3; m++) { l[m] = min(l[m], b[i].l[m]); h[m] = max(h[m], b[i].h[m]); } m0 += b[i].n; if (!m0 || !rn[i + 1]) continue; f cs = ar(l, h) * m0 + ra[i + 1] * rn[i + 1]; if (cs < bc) { bc = cs; bk = k; bs = i; } } }
    int mid; if (bk < 0) mid = (J.a + J.b) / 2; else { f s = B * .9999f / (ch[bk] - cl[bk]); mid = partition(id.begin() + J.a, id.begin() + J.b, [&](int t) { return (int)((G(c[t], bk) - cl[bk]) * s) <= bs; }) - id.begin(); if (mid == J.a || mid == J.b) mid = (J.a + J.b) / 2; }
    int ci = N.size(); N[J.n].a = ci; N[J.n].n = 0; N.push_back({}); N.push_back({}); st.push_back({ ci, J.a, mid }); st.push_back({ ci + 1, mid, J.b }); }
  T.resize(nt); for (int i = 0; i < nt; i++) T[i] = S[id[i]];
}
// nearest hit (any = first one found); see-through things let a share of the rays past
static inline int trace(V o, V d, f tmax, Rng& R, bool any, f& tout, bool& back) {
  V iv = { 1 / (fabsf(d.x) > 1e-9f ? d.x : 1e-9f), 1 / (fabsf(d.y) > 1e-9f ? d.y : 1e-9f), 1 / (fabsf(d.z) > 1e-9f ? d.z : 1e-9f) }; __m128 O = _mm_set_ps(0, o.z, o.y, o.x), I = _mm_set_ps(0, iv.z, iv.y, iv.x); int st[64], sp = 0, cur = 0, hit = -1; f best = tmax;
  auto box = [&](const Node& n, f& tn) { __m128 a = _mm_mul_ps(_mm_sub_ps(_mm_loadu_ps(n.lo), O), I), b = _mm_mul_ps(_mm_sub_ps(_mm_loadu_ps(n.hi), O), I), mn = _mm_min_ps(a, b), mx = _mm_max_ps(a, b); alignas(16) f A[4], B[4]; _mm_store_ps(A, mn); _mm_store_ps(B, mx); tn = max(max(A[0], A[1]), max(A[2], 0.f)); return tn <= min(min(B[0], B[1]), min(B[2], best)); };
  f t0; if (!box(N[0], t0)) return -1;
  for (;;) { const Node& n = N[cur]; if (n.n > 0) { for (int i = n.a; i < n.a + n.n; i++) { const Tri& q = T[i]; V p = cross(d, q.e2); f dt = dot(q.e1, p); if (fabsf(dt) < 1e-12f) continue; f id = 1 / dt; V s = o - q.p; f u = dot(s, p) * id; if (u < 0 || u > 1) continue; V r = cross(s, q.e1); f v = dot(d, r) * id; if (v < 0 || u + v > 1) continue; f t = dot(q.e2, r) * id; if (t <= 1e-5f || t >= best) continue;
        if (PASS[q.id] > 0 && R.u() < PASS[q.id]) continue; best = t; hit = q.id; back = dt < 0; if (any) { tout = t; return hit; } }
      if (!sp) break; cur = st[--sp]; }
    else { f ta, tb; bool a = box(N[n.a], ta), b = box(N[n.a + 1], tb); if (a && b) { if (ta < tb) { st[sp++] = n.a + 1; cur = n.a; } else { st[sp++] = n.a; cur = n.a + 1; } } else if (a) cur = n.a; else if (b) cur = n.a + 1; else { if (!sp) break; cur = st[--sp]; } } }
  tout = best; return hit; }
static inline f shadow(V o, V d, f tmax) {
  V iv = { 1 / (fabsf(d.x) > 1e-9f ? d.x : 1e-9f), 1 / (fabsf(d.y) > 1e-9f ? d.y : 1e-9f), 1 / (fabsf(d.z) > 1e-9f ? d.z : 1e-9f) }; __m128 O = _mm_set_ps(0, o.z, o.y, o.x), I = _mm_set_ps(0, iv.z, iv.y, iv.x); int st[64], sp = 0, cur = 0; f tr = 1;
  auto box = [&](const Node& n) { __m128 a = _mm_mul_ps(_mm_sub_ps(_mm_loadu_ps(n.lo), O), I), b = _mm_mul_ps(_mm_sub_ps(_mm_loadu_ps(n.hi), O), I), mn = _mm_min_ps(a, b), mx = _mm_max_ps(a, b); alignas(16) f A[4], B[4]; _mm_store_ps(A, mn); _mm_store_ps(B, mx); return max(max(A[0], A[1]), max(A[2], 0.f)) <= min(min(B[0], B[1]), min(B[2], tmax)); };
  if (!box(N[0])) return 1;
  for (;;) { const Node& n = N[cur]; if (n.n > 0) { for (int i = n.a; i < n.a + n.n; i++) { const Tri& q = T[i]; V p = cross(d, q.e2); f dt = dot(q.e1, p); if (fabsf(dt) < 1e-12f) continue; f id = 1 / dt; V s = o - q.p; f u = dot(s, p) * id; if (u < 0 || u > 1) continue; V r = cross(s, q.e1); f v = dot(d, r) * id; if (v < 0 || u + v > 1) continue; f t = dot(q.e2, r) * id; if (t <= 1e-5f || t >= tmax) continue; tr *= PASS[q.id]; if (tr < .01f) return 0; }
      if (!sp) break; cur = st[--sp]; }
    else { bool a = box(N[n.a]), b = box(N[n.a + 1]); if (a && b) { st[sp++] = n.a + 1; cur = n.a; } else if (a) cur = n.a; else if (b) cur = n.a + 1; else { if (!sp) break; cur = st[--sp]; } } }
  return tr; }
static inline void basis(V n, V& t, V& b) { f s = n.z >= 0 ? 1.f : -1.f, a = -1 / (s + n.z), c = n.x * n.y * a; t = { 1 + s * n.x * n.x * a, s * c, -s * n.x }; b = { c, s + n.y * n.y * a, -n.y }; }
static inline V cosdir(V n, f u, f v) { V t, b; basis(n, t, b); f r = sqrtf(u), p = 2 * PI * v; return t * (r * cosf(p)) + b * (r * sinf(p)) + n * sqrtf(max(0.f, 1 - u)); }

// ---- lights ----
struct Lamp { int n; V at[24]; f range, rad; }; static vector<Lamp> LP; static vector<V> SN; static f GROUND = .22f, SKYH = 1.f;
extern "C" void lights(int nl, const int* cnt, const f* at, const f* range, const f* rad, int ns, const f* sd, f ground, f skyh) { LP.clear(); for (int i = 0, o = 0; i < nl; i++) { Lamp L; L.n = min(cnt[i], 24); for (int k = 0; k < cnt[i]; k++, o++) if (k < 24) L.at[k] = { at[o * 3], at[o * 3 + 1], at[o * 3 + 2] }; L.range = range[i]; L.rad = rad[i]; LP.push_back(L); } SN.clear(); for (int i = 0; i < ns; i++) SN.push_back({ sd[i * 3], sd[i * 3 + 1], sd[i * 3 + 2] }); GROUND = ground; SKYH = skyh; }
// one lamp at a point, as the engine lights it (three r128: (1 - d / range)^2, no inverse square), with n shadow rays to its bulb; un = the same without shadows
static f CLR = .14f; extern "C" void clearance(f c) { CLR = c; }   // how near a lamp its own fittings stop counting as shadow casters
static inline f lamp(const Lamp& L, V p, V n, int nr, Rng& R, f& un) { f e = 0; un = 0; for (int k = 0; k < L.n; k++) { V d = L.at[k] - p; f l = len(d); if (l >= L.range || l < 1e-4f) continue; f c = dot(d, n) / l, w = 1 - l / L.range; w *= w; f soft = min(1.f, L.rad / max(l, .02f)); if (c < -soft) continue; un += max(c, 0.f) * w; f acc = 0;
    int m = max(1, nr / L.n); f R0 = R.u(), R1 = R.u(); for (int i = 0; i < m; i++) { f z = 2 * fmodf(R0 + (i + .5f) * .7548776662f, 1.f) - 1, a = 2 * PI * fmodf(R1 + (i + .5f) * .5698402910f, 1.f), r = sqrtf(1 - z * z); V q = L.at[k] + V{ r * cosf(a), z, r * sinf(a) } * L.rad, D = q - p; f dl = len(D); D = D * (1 / dl); f cc = dot(D, n); if (cc <= 0) continue; acc += cc * shadow(p, D, max(dl - max(L.rad * 1.6f, CLR), 1e-3f)); } e += acc / m * w; } un /= L.n; return e / L.n; }

// ---- the cache: small surface cells, by place and facing ----
static int NC; static vector<f> E, D0; static unordered_map<uint64_t, int> CM; static f CS = .25f, CF = 1.6f, RNEAR = 14; static vector<V> EYE;
static inline f deye(V p) { f d = 1e18f; for (auto& e : EYE) { V q = e - p; d = min(d, dot(q, q)); } return sqrtf(d); }
static inline uint64_t key(V p, V n, f s, int lv) { int ax = fabsf(n.x) > fabsf(n.y) ? (fabsf(n.x) > fabsf(n.z) ? (n.x > 0 ? 0 : 1) : (n.z > 0 ? 4 : 5)) : (fabsf(n.y) > fabsf(n.z) ? (n.y > 0 ? 2 : 3) : (n.z > 0 ? 4 : 5)); p = p + n * (s * .02f); uint64_t x = (uint64_t)(int64_t)floorf(p.x / s) & 0xFFFFF, y = (uint64_t)(int64_t)floorf(p.y / s) & 0x3FFFF, z = (uint64_t)(int64_t)floorf(p.z / s) & 0xFFFFF; return x | y << 20 | z << 38 | (uint64_t)ax << 58 | (uint64_t)lv << 61; }
static int NCH() { return 4 + (int)LP.size() * 3 + (int)SN.size() * 3; }   // sky RGB, ambient, lamps RGB, suns RGB
static inline int cellOf(V p, V n) { bool nr = deye(p) < RNEAR; auto it = CM.find(key(p, n, nr ? CS : CF, nr ? 0 : 1)); if (it == CM.end() && nr) it = CM.find(key(p, n, CF, 1)); return it == CM.end() ? -1 : it->second; }
extern "C" int cells(int ne, const f* eye, f cs, f rnear, int per, int rays, int bounces) {
  EYE.assign((V*)eye, (V*)eye + ne); CS = cs; RNEAR = rnear; CM.clear(); struct S { V p, n; int c; }; vector<S> sm; vector<int> cn; Rng R(77);
  for (int i = 0; i < NT; i++) { if (PASS[i] > .7f) continue; V a, e1, e2; { /* source order */ } }
  vector<int> back(NT); for (int i = 0; i < NT; i++) back[T[i].id] = i;
  for (int i = 0; i < NT; i++) { const Tri& q = T[back[i]]; V n = GN[i]; f A = len(cross(q.e1, q.e2)) * .5f; if (A < 1e-9f || PASS[i] > .7f) continue; V c = q.p + (q.e1 + q.e2) * (1 / 3.f); f d = deye(c), rr = sqrtf(A); bool nr = d < RNEAR + rr; f s = nr ? CS : CF; f want = A / (s * s) * per * 1.6f; int m = (int)want + (R.u() < want - (int)want ? 1 : 0); m = min(m, 60000); if (!nr && m > 4000) m = 4000;
    for (int k = 0; k < m; k++) { f u = R.u(), v = R.u(); if (u + v > 1) { u = 1 - u; v = 1 - v; } V p = q.p + q.e1 * u + q.e2 * v; bool in = deye(p) < RNEAR; f cs2 = in ? CS : CF; if (!in && nr && R.u() > (CS * CS) / (CF * CF) * 4) continue; for (int sd = 0; sd < (DS[i] ? 2 : 1); sd++) { V nn = sd ? n * -1.f : n; uint64_t ky = key(p, nn, cs2, in ? 0 : 1); auto it = CM.find(ky); int id; if (it == CM.end()) { id = cn.size(); CM[ky] = id; cn.push_back(0); } else id = it->second; if (cn[id] >= per) continue; cn[id]++; sm.push_back({ p + nn * 2e-3f, nn, id }); } } }
  NC = cn.size(); int C = NCH(), nl = LP.size(), ns = SN.size(); D0.assign((size_t)NC * C, 0); vector<int> hc(sm.size() * rays), ht(sm.size() * rays); sort(sm.begin(), sm.end(), [](const S& a, const S& b) { return a.c < b.c; }); vector<int> first(NC + 1, 0); for (auto& s : sm) first[s.c + 1]++; for (int i = 0; i < NC; i++) first[i + 1] += first[i];
  #pragma omp parallel for schedule(dynamic, 64)
  for (int c = 0; c < NC; c++) { f* d = &D0[(size_t)c * C]; int m = first[c + 1] - first[c], ok = 0; for (int k = first[c]; k < first[c + 1]; k++) { S& s = sm[k]; Rng r(k + 1); int bk = 0; f sky = 0; f rx = r.u(), ry = r.u();
      for (int i = 0; i < rays; i++) { f u = fmodf(rx + (i + .5f) * .7548776662f, 1.f), v = fmodf(ry + (i + .5f) * .5698402910f, 1.f); V dr = cosdir(s.n, u, v); f t; bool b; int h = trace(s.p, dr, 1e9f, r, false, t, b); size_t o = (size_t)k * rays + i; if (h < 0) { sky += dr.y > 0 ? 1 : GROUND; hc[o] = -1; ht[o] = -1; } else { ht[o] = h; if (b && !DS[h]) { bk++; hc[o] = -2; } else hc[o] = cellOf(s.p + dr * t, b ? GN[h] * -1.f : GN[h]); } }
      if (bk > rays * .55f) { for (int i = 0; i < rays; i++) hc[(size_t)k * rays + i] = -3; continue; } ok++; for (int j = 0; j < 3; j++) d[j] += sky / rays;
      for (int l = 0; l < nl; l++) { f un, e = lamp(LP[l], s.p, s.n, 4, r, un); for (int j = 0; j < 3; j++) d[4 + l * 3 + j] += e; }
      for (int l = 0; l < ns; l++) { f cc = dot(SN[l], s.n); if (cc <= 0) continue; f w = cc * shadow(s.p, SN[l], 1e9f); for (int j = 0; j < 3; j++) d[4 + nl * 3 + l * 3 + j] += w; } }
    if (ok) for (int j = 0; j < C; j++) d[j] /= ok; }
  E = D0; vector<f> Q; for (int it = 0; it < bounces; it++) { Q = E;
    #pragma omp parallel for schedule(dynamic, 64)
    for (int c = 0; c < NC; c++) { vector<f> a(C, 0.f); int m = 0; for (int k = first[c]; k < first[c + 1]; k++) { size_t o = (size_t)k * rays; if (hc[o] == -3) continue; m++; for (int i = 0; i < rays; i++) { int h = ht[o + i], q = hc[o + i]; if (h < 0) { a[3] += 1; continue; } if (q == -2) continue; const f* al = &ALB[h * 3]; if (q < 0) { for (int j = 0; j < 3; j++) a[j] += .3f * al[j]; a[3] += al[1]; continue; } const f* e = &Q[(size_t)q * C]; for (int j = 0; j < 3; j++) a[j] += e[j] * al[j]; a[3] += .55f + .45f * e[3] * al[1]; for (int j = 4; j < C; j++) a[j] += e[j] * al[(j - 4) % 3]; } }
      f* e = &E[(size_t)c * C]; const f* d = &D0[(size_t)c * C]; for (int j = 0; j < C; j++) e[j] = d[j] + (m ? a[j] / (m * (f)rays) : 0); } }
  return NC; }
// ---- the final gather. Per sample: T[3] sky, A ambient, per lamp: total, the engine's own unshadowed value and what is seen of it, per sun RGB; bad = share of rays that met the inside of something
extern "C" void gather(int n, const f* P, const f* Nn, const uint8_t* ds, int rays, int lr, uint32_t seed, f* oT, f* oA, f* oL, f* oI, f* oU, f* oS, f* oB, f* oD) {
  int C = NCH(), nl = LP.size(), ns = SN.size();
  #pragma omp parallel for schedule(dynamic, 256)
  for (int k = 0; k < n; k++) { V p0 = { P[k * 3], P[k * 3 + 1], P[k * 3 + 2] }, nn = norm({ Nn[k * 3], Nn[k * 3 + 1], Nn[k * 3 + 2] }); vector<f> a(C, 0.f); int bk = 0; f near = 0; Rng r(k * 7 + seed); int sides = ds && ds[k] ? 2 : 1; for (int j = 0; j < nl; j++) oL[k * nl + j] = oU[k * nl + j] = 0;
    for (int sd = 0; sd < sides; sd++) { f w = sides == 1 ? 1.f : sd ? .4f : .6f; V n1 = sd ? nn * -1.f : nn, p = p0 + n1 * 3e-3f; int m = sides == 1 ? rays : rays / 2; f rx = r.u(), ry = r.u(), ww = w / m;
      for (int i = 0; i < m; i++) { f u = fmodf(rx + (i + .5f) * .7548776662f, 1.f), v = fmodf(ry + (i + .5f) * .5698402910f, 1.f); V dr = cosdir(n1, u, v); f t; bool b; int h = trace(p, dr, 1e9f, r, false, t, b); if (h < 0) { f s = dr.y > 0 ? 1 : GROUND; for (int j = 0; j < 3; j++) a[j] += s * ww; a[3] += ww; continue; } near += ww / (t + .015f);
        if (b && !DS[h]) { if (t < .5f) bk++; continue; } const f* al = &ALB[h * 3]; int q = cellOf(p + dr * t, b ? GN[h] * -1.f : GN[h]); f amb = .3f + .7f * min(1.f, t / .9f); if (q < 0) { for (int j = 0; j < 3; j++) a[j] += .3f * al[j] * ww; a[3] += amb * ww; continue; } const f* e = &E[(size_t)q * C]; f nw = ww * (.22f + .78f * min(1.f, t / (CS * .9f))); for (int j = 0; j < 3; j++) a[j] += e[j] * al[j] * nw; a[3] += amb * ww; for (int j = 4; j < C; j++) a[j] += e[j] * al[(j - 4) % 3] * nw; }
      for (int l = 0; l < nl; l++) { f un, e = lamp(LP[l], p, n1, lr, r, un); oL[k * nl + l] += e * w; if (sd == 0) oU[k * nl + l] = un; } }
    for (int j = 0; j < 3; j++) oT[k * 3 + j] = a[j]; oA[k] = a[3]; oB[k] = bk / (f)rays; oD[k] = 1.f / max(near, .05f);
    for (int l = 0; l < nl; l++) oI[k * nl + l] = .2126f * a[4 + l * 3] + .7152f * a[5 + l * 3] + .0722f * a[6 + l * 3]; for (int j = 0; j < ns * 3; j++) oS[k * ns * 3 + j] = a[4 + nl * 3 + j]; } }
// which samples can be seen from where people stand or sit
extern "C" void seen(int n, const f* P, const f* Nn, int ne, const f* eye, uint8_t* o) {
  #pragma omp parallel for schedule(dynamic, 256)
  for (int k = 0; k < n; k++) { V nn = { Nn[k * 3], Nn[k * 3 + 1], Nn[k * 3 + 2] }, p = V{ P[k * 3], P[k * 3 + 1], P[k * 3 + 2] } + nn * 4e-3f; Rng r(k + 5); o[k] = 0; for (int i = 0; i < ne; i++) { V e = { eye[i * 3], eye[i * 3 + 1], eye[i * 3 + 2] }, d = e - p; f l = len(d); if (l < 1e-3f || dot(d, nn) <= 0) continue; f t; bool b; if (trace(p, d * (1 / l), l, r, true, t, b) < 0) { o[k] = 1; break; } } } }

// is there a roof over this point? (five rays up, within 25 degrees)
extern "C" void roof(int n, const f* P, const f* Nn, uint8_t* o) {
  #pragma omp parallel for schedule(dynamic, 256)
  for (int k = 0; k < n; k++) { Rng r(k + 3); int h = 0; V nn = { Nn[k * 3], Nn[k * 3 + 1], Nn[k * 3 + 2] }, p = V{ P[k * 3], P[k * 3 + 1], P[k * 3 + 2] } + nn * .02f; for (int i = 0; i < 5; i++) { V d = norm({ (r.u() - .5f) * .8f, 1, (r.u() - .5f) * .8f }); f t; bool b; if (trace(p, d, 14.f, r, true, t, b) >= 0) h++; } o[k] = h >= 4; } }
