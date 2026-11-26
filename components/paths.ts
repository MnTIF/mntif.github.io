/** Path helpers shared by the terminal file system and clickable links. */

export function splitPath(p: string): string[] {
  return p.split("/").filter((s) => s.length > 0);
}

export function resolvePath(cwd: string, arg: string | undefined): string {
  if (arg === "~") return "/";
  if (!arg || arg === "") return cwd || "/";
  let parts: string[];
  if (arg.startsWith("~/")) {
    parts = splitPath(arg.slice(1));
  } else if (arg.startsWith("/")) {
    parts = splitPath(arg);
  } else {
    parts = [...splitPath(cwd), ...splitPath(arg)];
  }
  const stack: string[] = [];
  for (const part of parts) {
    if (part === "." || part === "") continue;
    if (part === "..") {
      stack.pop();
    } else {
      stack.push(part);
    }
  }
  return "/" + stack.join("/");
}

/** Path of `target` as seen from `cwd`, e.g. ("/team", "/engagements/past") -> "../../team". */
export function relativePath(cwd: string, target: string): string {
  const from = splitPath(cwd);
  const to = splitPath(target);
  let i = 0;
  while (i < from.length && i < to.length && from[i] === to[i]) i++;
  const parts = [...Array(from.length - i).fill(".."), ...to.slice(i)];
  return parts.length ? parts.join("/") : ".";
}

/** Rewrite every absolute path argument in a command line so it is relative to `cwd`. */
export function relativizeCommand(cmd: string, cwd: string): string {
  let here = cwd;
  return cmd
    .split("&&")
    .map((segment) => {
      const words = segment.trim().split(/\s+/);
      const out = words.map((w, idx) =>
        idx > 0 && w.startsWith("/") ? relativePath(here, w) : w,
      );
      if (words[0] === "cd" && words[1]) here = resolvePath(here, words[1]);
      return out.join(" ");
    })
    // "cd ." is a no-op: drop it so `cd . && ls` reads as just `ls`
    .filter((segment, i, all) => !(segment === "cd ." && all.length > 1))
    .join(" && ");
}
