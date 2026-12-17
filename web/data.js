// Each snippet: old vs modern Go. Code uses String.raw so Go escapes stay intact.
const r = String.raw;
const SNIPPETS = [
{
  id: "min-max", title: "min and max builtins", category: "Language", since: "1.21",
  summary: "Smallest/largest of several values without writing a helper.",
  old: { label: "Before 1.21", code: r`func minInt(a, b int) int {
	if a < b {
		return a
	}
	return b
}

x := minInt(a, b)` },
  modern: { code: r`x := min(a, b)
y := max(a, b, c) // any ordered type, any arg count` },
  why: "Built into the language: works for ints, floats and strings, no per-type helpers."
},
{
  id: "range-int", title: "Range over an integer", category: "Language", since: "1.22",
  summary: "Repeat N times without the three-clause for loop.",
  old: { label: "Before 1.22", code: r`for i := 0; i < 10; i++ {
	fmt.Println(i)
}` },
  modern: { code: r`for i := range 10 {
	fmt.Println(i)
}` },
  why: "Less boilerplate and no off-by-one slips in the loop header."
},
{
  id: "loopvar", title: "Per-iteration loop variables", category: "Language", since: "1.22",
  summary: "Each iteration gets its own copy of the loop variable.",
  old: { label: "Before 1.22", code: r`for _, v := range items {
	v := v // required, or goroutines share one v
	go func() {
		process(v)
	}()
}` },
  modern: { code: r`for _, v := range items {
	go func() {
		process(v) // v is new each iteration
	}()
}` },
  why: "Removes one of Go's most famous gotchas. Requires go 1.22+ in go.mod."
},
{
  id: "any", title: "any instead of interface{}", category: "Language", since: "1.18",
  summary: "A readable alias for the empty interface.",
  old: { label: "Before 1.18", code: r`func Print(v interface{}) {
	fmt.Println(v)
}

data := map[string]interface{}{"a": 1}` },
  modern: { code: r`func Print(v any) {
	fmt.Println(v)
}

data := map[string]any{"a": 1}` },
  why: "Identical type, far less noise. gofmt -r 'interface{} -> any' migrates a codebase."
},
{
  id: "generics", title: "Generics over interface{} and copy-paste", category: "Language", since: "1.18",
  summary: "Type-safe reusable functions and containers.",
  old: { label: "Before 1.18", code: r`func MapInts(xs []int, f func(int) int) []int {
	out := make([]int, 0, len(xs))
	for _, x := range xs {
		out = append(out, f(x))
	}
	return out
}
// ...and again for string, float64, ...` },
  modern: { code: r`func Map[T, U any](xs []T, f func(T) U) []U {
	out := make([]U, 0, len(xs))
	for _, x := range xs {
		out = append(out, f(x))
	}
	return out
}` },
  why: "One implementation, compile-time type safety, no type assertions."
},
{
  id: "clear", title: "clear() for maps and slices", category: "Collections", since: "1.21",
  summary: "Empty a map or zero a slice in one call.",
  old: { label: "Before 1.21", code: r`for k := range m {
	delete(m, k)
}

for i := range s {
	s[i] = 0
}` },
  modern: { code: r`clear(m) // removes all entries
clear(s) // zeroes all elements` },
  why: "Intent is obvious, and the compiler optimizes the map case."
},
{
  id: "slices-contains", title: "slices.Contains and friends", category: "Collections", since: "1.21",
  summary: "Standard helpers for searching slices.",
  old: { label: "Before 1.21", code: r`found := false
for _, v := range names {
	if v == "bob" {
		found = true
		break
	}
}` },
  modern: { code: r`found := slices.Contains(names, "bob")
i := slices.Index(names, "bob")
j, ok := slices.BinarySearch(sorted, "bob")` },
  why: "Generic, tested, and shorter. Also see slices.IndexFunc, slices.ContainsFunc."
},
{
  id: "slices-sort", title: "slices.Sort and SortFunc", category: "Collections", since: "1.21",
  summary: "Type-safe sorting without reflection.",
  old: { label: "sort.Slice", code: r`sort.Slice(people, func(i, j int) bool {
	return people[i].Age < people[j].Age
})

sort.Ints(nums)` },
  modern: { code: r`slices.SortFunc(people, func(a, b Person) int {
	return cmp.Compare(a.Age, b.Age)
})

slices.Sort(nums)` },
  why: "Comparator receives values, not indexes (harder to get wrong) and avoids reflection, so it's faster."
},
{
  id: "cmp-or", title: "cmp.Or for multi-key sorting and defaults", category: "Collections", since: "1.22",
  summary: "Return the first non-zero value.",
  old: { label: "Before 1.22", code: r`port := cfg.Port
if port == 0 {
	port = 8080
}

// multi-key sort
if a.Last != b.Last {
	return strings.Compare(a.Last, b.Last)
}
return strings.Compare(a.First, b.First)` },
  modern: { code: r`port := cmp.Or(cfg.Port, 8080)

// multi-key sort
return cmp.Or(
	strings.Compare(a.Last, b.Last),
	strings.Compare(a.First, b.First),
)` },
  why: "Chains fallbacks declaratively; perfect for comparators."
},
{
  id: "maps-keys", title: "Sorted map keys with iterators", category: "Collections", since: "1.23",
  summary: "Collect and sort map keys in a single expression.",
  old: { label: "Before 1.23", code: r`keys := make([]string, 0, len(m))
for k := range m {
	keys = append(keys, k)
}
sort.Strings(keys)` },
  modern: { code: r`keys := slices.Sorted(maps.Keys(m))` },
  why: "maps.Keys returns an iterator (iter.Seq); slices.Sorted consumes it."
},
{
  id: "split-seq", title: "Lazy iteration with range-over-func", category: "Collections", since: "1.24",
  summary: "Iterate pieces without allocating a whole slice.",
  old: { label: "Before 1.24", code: r`for _, line := range strings.Split(text, "\n") {
	handle(line) // allocates the full []string first
}` },
  modern: { code: r`for line := range strings.SplitSeq(text, "\n") {
	handle(line) // yields one piece at a time
}` },
  why: "Iterators (1.23) are now used across the stdlib: SplitSeq, Lines, FieldsSeq and more."
},
{
  id: "errors-wrap", title: "Wrap errors with %w, inspect with errors.Is/As", category: "Errors", since: "1.13",
  summary: "Preserve the error chain while adding context.",
  old: { label: "Before 1.13", code: r`if err != nil {
	return fmt.Errorf("load config: %v", err) // chain lost
}

if err == io.EOF { /* breaks once wrapped */ }
if pe, ok := err.(*fs.PathError); ok { _ = pe }` },
  modern: { code: r`if err != nil {
	return fmt.Errorf("load config: %w", err)
}

if errors.Is(err, io.EOF) { /* works through wraps */ }
var pe *fs.PathError
if errors.As(err, &pe) { _ = pe.Path }` },
  why: "Comparisons and type checks keep working however many layers add context."
},
{
  id: "errors-join", title: "errors.Join for multiple errors", category: "Errors", since: "1.20",
  summary: "Combine several failures into one error.",
  old: { label: "Before 1.20", code: r`var msgs []string
for _, f := range files {
	if err := process(f); err != nil {
		msgs = append(msgs, err.Error())
	}
}
if len(msgs) > 0 {
	return errors.New(strings.Join(msgs, "; "))
}` },
  modern: { code: r`var errs []error
for _, f := range files {
	if err := process(f); err != nil {
		errs = append(errs, err)
	}
}
return errors.Join(errs...) // nil if empty` },
  why: "errors.Is/As still see every joined error; nil-when-empty built in."
},
{
  id: "slog", title: "Structured logging with log/slog", category: "Standard Library", since: "1.21",
  summary: "Leveled, key-value logs with JSON support in the stdlib.",
  old: { label: "log package", code: r`log.Printf("user login failed: user=%s ip=%s", user, ip)` },
  modern: { code: r`slog.Warn("user login failed",
	"user", user,
	"ip", ip,
)
// JSON: slog.New(slog.NewJSONHandler(os.Stdout, nil))` },
  why: "Machine-parseable output, levels, and pluggable handlers without third-party deps."
},
{
  id: "readfile", title: "os.ReadFile instead of io/ioutil", category: "Standard Library", since: "1.16",
  summary: "ioutil is deprecated; its functions moved to os and io.",
  old: { label: "Before 1.16", code: r`data, err := ioutil.ReadFile("a.txt")
err = ioutil.WriteFile("b.txt", data, 0644)
body, _ := ioutil.ReadAll(resp.Body)
dir, _ := ioutil.TempDir("", "x")` },
  modern: { code: r`data, err := os.ReadFile("a.txt")
err = os.WriteFile("b.txt", data, 0o644)
body, _ := io.ReadAll(resp.Body)
dir, _ := os.MkdirTemp("", "x")` },
  why: "Same behavior, non-deprecated packages. Linters flag io/ioutil."
},
{
  id: "embed", title: "go:embed for static assets", category: "Standard Library", since: "1.16",
  summary: "Ship files inside the binary with no code generation.",
  old: { label: "go-bindata etc.", code: r`//go:generate go-bindata -o assets.go templates/...

tpl, _ := Asset("templates/index.html")` },
  modern: { code: r`//go:embed templates
var templates embed.FS

tpl, _ := templates.ReadFile("templates/index.html")` },
  why: "No extra tool, no generated files in git, works with http.FileServerFS and html/template."
},
{
  id: "strings-cut", title: "strings.Cut instead of Index + slicing", category: "Standard Library", since: "1.18",
  summary: "Split around the first separator safely.",
  old: { label: "Before 1.18", code: r`i := strings.Index(s, "=")
if i < 0 {
	return "", ""
}
key, val := s[:i], s[i+1:]` },
  modern: { code: r`key, val, found := strings.Cut(s, "=")
if !found {
	return "", ""
}` },
  why: "No index arithmetic. Also: strings.CutPrefix / CutSuffix (1.20)."
},
{
  id: "json-omitzero", title: "JSON omitzero tag", category: "Standard Library", since: "1.24",
  summary: "Omit zero values, including structs like time.Time.",
  old: { label: "omitempty", code: r`type Event struct {
	// omitempty never omits a struct, so zero time still prints
	At time.Time ` + "`json:\"at,omitempty\"`" + r`
}` },
  modern: { code: r`type Event struct {
	At time.Time ` + "`json:\"at,omitzero\"`" + r` // omitted when zero
}` },
  why: "omitempty can't treat structs as empty; omitzero uses IsZero() or the zero value."
},
{
  id: "once", title: "sync.OnceValue for lazy init", category: "Concurrency", since: "1.21",
  summary: "Compute once, return the result everywhere.",
  old: { label: "Before 1.21", code: r`var (
	once sync.Once
	cfg  *Config
)

func GetConfig() *Config {
	once.Do(func() { cfg = loadConfig() })
	return cfg
}` },
  modern: { code: r`var GetConfig = sync.OnceValue(loadConfig)` },
  why: "No shared variables to mis-handle. OnceValues also caches an error."
},
{
  id: "atomic-types", title: "Typed atomics", category: "Concurrency", since: "1.19",
  summary: "Type-safe atomic values instead of function calls on raw ints.",
  old: { label: "Before 1.19", code: r`var hits int64

atomic.AddInt64(&hits, 1)
n := atomic.LoadInt64(&hits) // easy to forget and read hits directly` },
  modern: { code: r`var hits atomic.Int64

hits.Add(1)
n := hits.Load()` },
  why: "The type makes plain, racy access impossible, and guarantees 64-bit alignment."
},
{
  id: "signal-ctx", title: "signal.NotifyContext for graceful shutdown", category: "Concurrency", since: "1.16",
  summary: "Turn OS signals into context cancellation.",
  old: { label: "Before 1.16", code: r`sigs := make(chan os.Signal, 1)
signal.Notify(sigs, os.Interrupt, syscall.SIGTERM)
ctx, cancel := context.WithCancel(context.Background())
go func() {
	<-sigs
	cancel()
}()` },
  modern: { code: r`ctx, stop := signal.NotifyContext(context.Background(),
	os.Interrupt, syscall.SIGTERM)
defer stop()` },
  why: "No goroutine or channel plumbing. Pass ctx down and everything stops together."
},
{
  id: "waitgroup-go", title: "WaitGroup.Go", category: "Concurrency", since: "1.25",
  summary: "Start a goroutine and track it in one call.",
  old: { label: "Before 1.25", code: r`var wg sync.WaitGroup
for _, j := range jobs {
	wg.Add(1)
	go func() {
		defer wg.Done()
		run(j)
	}()
}
wg.Wait()` },
  modern: { code: r`var wg sync.WaitGroup
for _, j := range jobs {
	wg.Go(func() { run(j) })
}
wg.Wait()` },
  why: "Add/Done pairing mistakes (a classic deadlock source) disappear."
},
{
  id: "http-mux", title: "Method and wildcard routing in net/http", category: "Web", since: "1.22",
  summary: "The stdlib router now handles verbs and path params.",
  old: { label: "Before 1.22", code: r`http.HandleFunc("/users/", func(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "method not allowed", 405)
		return
	}
	id := strings.TrimPrefix(r.URL.Path, "/users/")
	fmt.Fprintln(w, id)
})` },
  modern: { code: r`mux := http.NewServeMux()
mux.HandleFunc("GET /users/{id}", func(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintln(w, r.PathValue("id"))
})` },
  why: "Automatic 405s, typed path params, and often no need for a third-party router."
},
{
  id: "bench-loop", title: "b.Loop() in benchmarks", category: "Testing", since: "1.24",
  summary: "A benchmark loop the compiler can't optimize away.",
  old: { label: "Before 1.24", code: r`func BenchmarkParse(b *testing.B) {
	for i := 0; i < b.N; i++ {
		Parse(input)
	}
}` },
  modern: { code: r`func BenchmarkParse(b *testing.B) {
	for b.Loop() {
		Parse(input)
	}
}` },
  why: "Setup runs once, results aren't dead-code-eliminated, and the loop body is timed correctly."
},
{
  id: "t-context", title: "t.Context() in tests", category: "Testing", since: "1.24",
  summary: "A per-test context cancelled just before cleanup.",
  old: { label: "Before 1.24", code: r`func TestWorker(t *testing.T) {
	ctx, cancel := context.WithCancel(context.Background())
	defer cancel()
	run(ctx)
}` },
  modern: { code: r`func TestWorker(t *testing.T) {
	run(t.Context())
}` },
  why: "Goroutines started by the test shut down automatically when it ends."
},
{
  id: "new-expr", title: "new(expr): pointers to values in one expression", category: "Language", since: "1.26",
  summary: "Initialize a pointer inline instead of declaring a temporary variable.",
  old: { label: "Before 1.26", code: r`age := 36
p := Person{Name: "Ada", Age: &age}

// ...or the helper every codebase ends up with:
func ptr[T any](v T) *T { return &v }

p = Person{Name: "Ada", Age: ptr(36)}` },
  modern: { code: r`p := Person{Name: "Ada", Age: new(36)}

s := new("hello") // *string` },
  why: "Optional fields (JSON, protobuf, SQL) become a single expression, and the ptr helper disappears."
},
{
  id: "generic-methods", title: "Generic methods", category: "Language", since: "1.27",
  summary: "Methods can now declare their own type parameters.",
  old: { label: "Before 1.27", code: r`type Store struct{ items []any }

// methods could not have type parameters,
// so this had to be a package-level function
func StoreAdd[T any](s *Store, v T) {
	s.items = append(s.items, v)
}

StoreAdd(&s, 42)` },
  modern: { code: r`type Store struct{ items []any }

func (s *Store) Add[T any](v T) {
	s.items = append(s.items, v)
}

s.Add(42)` },
  why: "Generic operations live on the type and read naturally at the call site. Interface methods still can't have type parameters."
},
{
  id: "infer-assign", title: "Type inference when assigning generic functions", category: "Language", since: "1.27",
  summary: "Drop explicit type arguments when the target function type is known.",
  old: { label: "Before 1.27", code: r`func Identity[T any](x T) T { return x }

var f func(int) int = Identity[int]` },
  modern: { code: r`func Identity[T any](x T) T { return x }

var f func(int) int = Identity` },
  why: "The compiler infers T from the destination type, so there is no instantiation noise."
},
{
  id: "errors-astype", title: "errors.AsType", category: "Errors", since: "1.26",
  summary: "A generic, type-safe errors.As without the pointer-to-pointer dance.",
  old: { label: "errors.As", code: r`var pe *fs.PathError
if errors.As(err, &pe) {
	fmt.Println(pe.Path)
}` },
  modern: { code: r`if pe, ok := errors.AsType[*fs.PathError](err); ok {
	fmt.Println(pe.Path)
}` },
  why: "No pre-declared variable, no &target, and a wrong target type is a compile error instead of a runtime panic."
},
{
  id: "slog-multi", title: "slog.NewMultiHandler", category: "Standard Library", since: "1.26",
  summary: "Send each log record to several handlers (e.g. text to stderr and JSON to a file).",
  old: { label: "Before 1.26", code: r`// hand-rolled fan-out handler
type fanout []slog.Handler

func (f fanout) Handle(ctx context.Context, r slog.Record) error {
	var errs []error
	for _, h := range f {
		if h.Enabled(ctx, r.Level) {
			errs = append(errs, h.Handle(ctx, r.Clone()))
		}
	}
	return errors.Join(errs...)
}
// ...plus Enabled, WithAttrs and WithGroup` },
  modern: { code: r`h := slog.NewMultiHandler(
	slog.NewTextHandler(os.Stderr, nil),
	slog.NewJSONHandler(file, nil),
)
logger := slog.New(h)` },
  why: "Four methods of fiddly boilerplate (and its subtle bugs) replaced by one stdlib call."
},
{
  id: "cutlast", title: "strings.CutLast", category: "Standard Library", since: "1.27",
  summary: "Split around the last separator, the mirror image of strings.Cut.",
  old: { label: "Before 1.27", code: r`i := strings.LastIndex(path, "/")
if i < 0 {
	dir, file = "", path
} else {
	dir, file = path[:i], path[i+1:]
}` },
  modern: { code: r`dir, file, found := strings.CutLast(path, "/")` },
  why: "No index arithmetic and no off-by-one slips. bytes.CutLast works the same way."
},
{
  id: "url-clone", title: "url.URL.Clone and url.Values.Clone", category: "Standard Library", since: "1.27",
  summary: "Deep copies, so edits to the copy never leak into the original.",
  old: { label: "Before 1.27", code: r`u2 := *u // shallow: User still points at the same Userinfo
if u.User != nil {
	cp := *u.User
	u2.User = &cp
}

q2 := make(url.Values, len(q))
for k, v := range q {
	q2[k] = slices.Clone(v) // maps.Clone would share the slices
}` },
  modern: { code: r`u2 := u.Clone()
q2 := q.Clone()` },
  why: "A struct copy or maps.Clone looks like a copy but still shares memory. Clone is a real deep copy."
},
{
  id: "rand-n", title: "rand.Rand.N for durations and any integer type", category: "Standard Library", since: "1.27",
  summary: "The generic N is now available on a seeded generator, not only the global one.",
  old: { label: "Before 1.27", code: r`r := rand.New(rand.NewPCG(1, 2))

jitter := time.Duration(r.Int64N(int64(time.Second)))` },
  modern: { code: r`r := rand.New(rand.NewPCG(1, 2))

jitter := r.N(time.Second) // time.Duration` },
  why: "Reproducible (seeded) randomness without converting to and from int64."
},
{
  id: "json-v2", title: "encoding/json/v2", category: "Standard Library", since: "1.27",
  summary: "Stricter, more predictable JSON with options instead of global behavior.",
  old: { label: "encoding/json", code: r`var t T
// duplicate keys are silently accepted, last one wins
err := json.Unmarshal([]byte(` + "`" + r`{"a":"1","a":"2"}` + "`" + r`), &t)
// err == nil` },
  modern: { code: r`import jsonv2 "encoding/json/v2"

var t T
err := jsonv2.Unmarshal([]byte(` + "`" + r`{"a":"1","a":"2"}` + "`" + r`), &t)
// err != nil: duplicate name` },
  why: "v2 rejects duplicate names and invalid UTF-8 by default, and Marshal/Unmarshal take variadic options. v1 keeps working."
},
{
  id: "synctest-sleep", title: "synctest.Sleep", category: "Testing", since: "1.27",
  summary: "Advance the fake clock and let goroutines settle in one call.",
  old: { label: "Before 1.27", code: r`synctest.Test(t, func(t *testing.T) {
	go worker()
	time.Sleep(time.Hour)
	synctest.Wait()
	// assert...
})` },
  modern: { code: r`synctest.Test(t, func(t *testing.T) {
	go worker()
	synctest.Sleep(time.Hour)
	// assert...
})` },
  why: "Sleep and Wait were always used as a pair. Time-dependent tests run instantly and deterministically."
},
{
  id: "go-fix", title: "go fix modernizers", category: "Tooling", since: "1.26",
  summary: "Let the toolchain rewrite old idioms for you.",
  old: { label: "By hand", code: r`# hunt for old patterns and edit each one
grep -rn "interface{}" .
gofmt -r 'interface{} -> any' -w .
# ...then repeat for every other idiom` },
  modern: { code: r`go fix ./...

# preview first:
go fix -diff ./...` },
  why: "go fix was rewritten around modernizers that update code to newer idioms and library APIs. Run it after bumping the go version in go.mod."
},
];
if (typeof module !== "undefined") module.exports = SNIPPETS;
