# The small web server behind the page. helper.ps1 loads this file.
# It only answers this PC, and only a page that knows the secret made at the start. So another website cannot give it orders.
# Pictures and text of the page are sent from here, and dropped files are written here. Everything else waits for helper.ps1.
# Keep this file plain ASCII: PowerShell 5.1 misreads other characters without a BOM.
$WebCode = @'
using System; using System.IO; using System.Net; using System.Text; using System.Threading; using System.Collections.Generic; using System.Collections.Concurrent; using System.Text.RegularExpressions;
public class KitAsk { public string Path, Body = "", Reply = "{}"; public int Code = 200; public ManualResetEvent Done = new ManualResetEvent(false); }
public class KitWeb {
    HttpListener l; readonly BlockingCollection<KitAsk> asks = new BlockingCollection<KitAsk>(); readonly object naming = new object();
    public string Token, Root; public volatile string DropDir; public int Port; public int Uploads; volatile bool quit;
    static readonly Dictionary<string, string> Kinds = new Dictionary<string, string> { { ".html", "text/html; charset=utf-8" }, { ".js", "text/javascript; charset=utf-8" }, { ".css", "text/css; charset=utf-8" }, { ".svg", "image/svg+xml" } };
    public KitWeb(string root, int port) {
        Root = root; byte[] b = new byte[24]; using (var r = System.Security.Cryptography.RandomNumberGenerator.Create()) r.GetBytes(b);
        Token = BitConverter.ToString(b).Replace("-", "").ToLowerInvariant(); Exception last = null;
        for (int p = port; p < port + 40; p++) {
            try { l = new HttpListener(); l.Prefixes.Add("http://localhost:" + p + "/"); l.Start(); Port = p; last = null; break; } catch (HttpListenerException x) { last = x; }      // a listener that could not start is closed for good, so each port gets a new one
        }
        if (last != null) throw last;
        Thread t = new Thread(Listen) { IsBackground = true }; t.Start();
    }
    public KitAsk Next(int wait) { KitAsk a; return asks.TryTake(out a, wait) ? a : null; }
    public void Quit() { quit = true; Thread.Sleep(300); try { l.Stop(); l.Close(); } catch (Exception) { } }
    void Listen() { while (!quit) { HttpListenerContext c; try { c = l.GetContext(); } catch (Exception) { if (quit) return; continue; } ThreadPool.QueueUserWorkItem(delegate { Answer(c); }); } }
    static bool Same(string a, string b) { if (a == null || a.Length != b.Length) return false; int d = 0; for (int i = 0; i < a.Length; i++) d |= a[i] ^ b[i]; return d == 0; }
    static string Json(string s) { StringBuilder o = new StringBuilder("\""); foreach (char c in s) { if (c == '"' || c == '\\') o.Append('\\').Append(c); else if (c < 32 || c > 126) o.Append("\\u").Append(((int)c).ToString("x4")); else o.Append(c); } return o.Append('"').ToString(); }
    void Send(HttpListenerContext c, int code, string kind, byte[] b) {
        HttpListenerResponse r = c.Response; r.StatusCode = code; r.ContentType = kind; r.Headers["Cache-Control"] = "no-store"; r.Headers["X-Content-Type-Options"] = "nosniff"; r.Headers["Referrer-Policy"] = "no-referrer"; r.Headers["X-Frame-Options"] = "DENY";
        r.Headers["Content-Security-Policy"] = "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
        r.ContentLength64 = b.Length; r.OutputStream.Write(b, 0, b.Length); r.Close();
    }
    void Say(HttpListenerContext c, int code, string json) { Send(c, code, "application/json; charset=utf-8", Encoding.UTF8.GetBytes(json)); }
    void Answer(HttpListenerContext c) {
        try {
            HttpListenerRequest q = c.Request; string path = q.Url.AbsolutePath;
            if (!IPAddress.IsLoopback(q.RemoteEndPoint.Address)) { Say(c, 403, "{\"error\":\"Only this PC can open the kit.\"}"); return; }
            if (!path.StartsWith("/api/")) {
                string name = path == "/" ? "index.html" : path.Substring(1), kind; string full = Path.Combine(Root, Regex.IsMatch(name, "^[a-z]+\\.[a-z]+$") ? name : "none");
                if (q.HttpMethod != "GET" || !Kinds.TryGetValue(Path.GetExtension(full), out kind) || !File.Exists(full)) { Say(c, 404, "{\"error\":\"Not found\"}"); return; }
                Send(c, 200, kind, File.ReadAllBytes(full)); return;
            }
            string from = q.Headers["Origin"];
            if (q.HttpMethod != "POST" || !Same(q.Headers["X-Kit"], Token) || from != null && from != "http://localhost:" + Port) { Say(c, 403, "{\"error\":\"This page is from an earlier start. Open the kit again.\",\"old\":true}"); return; }
            if (path == "/api/upload") { Upload(c); return; }
            KitAsk a = new KitAsk { Path = path.Substring(5) }; if (q.ContentLength64 > 1000000) { Say(c, 413, "{\"error\":\"Too much text.\"}"); return; }
            using (StreamReader r = new StreamReader(q.InputStream, Encoding.UTF8)) a.Body = r.ReadToEnd();
            asks.Add(a); if (!a.Done.WaitOne(90000)) { Say(c, 503, "{\"error\":\"The helper is busy. One moment.\"}"); return; }
            Say(c, a.Code, a.Reply);
        } catch (Exception) { try { c.Response.Abort(); } catch (Exception) { } }
    }
    static readonly Regex Bad = new Regex("[\\x00-\\x1f<>:\"|?*]"), Device = new Regex("^(con|prn|aux|nul|com\\d|lpt\\d)(\\..*)?$", RegexOptions.IgnoreCase);
    public static string Clean(string rel) {      // a safe place inside the folder, or nothing
        List<string> l = new List<string>(); foreach (string s in rel.Split('/', '\\')) { if (s == "" || s == "." || s == "..") return null; string n = Bad.Replace(s, "_").TrimEnd(' ', '.'); if (n == "") return null; if (Device.IsMatch(n)) n = "_" + n; l.Add(n); }
        return l.Count == 0 ? null : string.Join("\\", l.ToArray());
    }
    void Upload(HttpListenerContext c) {
        // Written under a temporary name first. A file that is there already is never replaced: the new one gets a number.
        string tmp = null; Interlocked.Increment(ref Uploads);
        try {
            string rel = Clean(Uri.UnescapeDataString(c.Request.Headers["X-Name"] ?? "")); long size = c.Request.ContentLength64;
            if (rel == null || size < 0) { Say(c, 400, "{\"error\":\"That name cannot be used.\"}"); return; }
            string root = DropDir, to = Path.Combine(root, rel), dir = Path.GetDirectoryName(to); Directory.CreateDirectory(dir);
            DriveInfo d = null; try { d = new DriveInfo(Path.GetPathRoot(root)); } catch (Exception) { }
            if (d != null && d.AvailableFreeSpace < size + 50000000) { c.Request.InputStream.Close(); Say(c, 507, "{\"error\":\"There is no room for it on this drive.\"}"); return; }
            tmp = Path.Combine(dir, "~" + Guid.NewGuid().ToString("N") + ".part"); long got = 0; byte[] b = new byte[1 << 18];
            using (FileStream f = new FileStream(tmp, FileMode.CreateNew, FileAccess.Write, FileShare.None)) { int n; while ((n = c.Request.InputStream.Read(b, 0, b.Length)) > 0) { f.Write(b, 0, n); got += n; } f.Flush(true); }
            if (got != size) throw new IOException("Only a part of the file arrived.");
            lock (naming) {
                string stem = Path.Combine(dir, Path.GetFileNameWithoutExtension(to)), ext = Path.GetExtension(to); for (int k = 2; File.Exists(to) || Directory.Exists(to); k++) to = stem + " (" + k + ")" + ext;
                File.Move(tmp, to); tmp = null;
            }
            Say(c, 200, "{\"name\":" + Json(to.Substring(root.TrimEnd('\\').Length + 1)) + "}");
        } catch (HttpListenerException) { try { c.Response.Abort(); } catch (Exception) { } }
        catch (Exception x) { try { Say(c, 500, "{\"error\":" + Json(x.Message) + "}"); } catch (Exception) { } }
        finally { if (tmp != null) try { File.Delete(tmp); } catch (Exception) { } Interlocked.Decrement(ref Uploads); }
    }
}
'@
Add-Type -TypeDefinition $WebCode
