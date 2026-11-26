import type { ReactNode } from "react";
import Link from "next/link";
import { BLOG_POSTS, type BlogPost } from "@/lib/blog-posts";
import {
  AboutContent,
  ApplyContent,
  ContactContent,
  ENGAGEMENTS,
  EngagementOverview,
  EngagementsReadme,
  MemberCard,
  ModelContent,
  PAST,
  PastCompanyCard,
  TEAM,
  WorkstreamContent,
} from "./content";
import { resolvePath, splitPath } from "./paths";

export type FsFile = { kind: "file"; render: () => ReactNode };
export type FsDir = { kind: "dir"; children: Record<string, FsNode> };
export type FsNode = FsFile | FsDir;

function file(render: () => ReactNode): FsFile {
  return { kind: "file", render };
}

function dir(children: Record<string, FsNode>): FsDir {
  return { kind: "dir", children };
}

const BlogReadme = () => (
  <div className="term-output">
    <p className="term-para term-para--dim">
      Field notes from the M&amp;T Innovation Fund community. Click any post for a
      teaser, then follow the link for the full read.
    </p>
  </div>
);

function BlogTeaser({ post }: { post: BlogPost }) {
  return (
    <div className="term-output">
      <div className="term-card">
        <p className="term-line term-line--dim">{post.date}</p>
        <p className="term-para">
          <strong>{post.title}</strong>
        </p>
        <p className="term-para term-para--dim">{post.summary}</p>
        <Link className="term-link" href={`/blog/${post.slug}/`}>
          &rarr; read full post
        </Link>
      </div>
    </div>
  );
}

function buildBlogDir(): FsDir {
  const children: Record<string, FsNode> = {
    "README.md": file(BlogReadme),
  };
  const sorted = [...BLOG_POSTS].sort((a, b) => b.date.localeCompare(a.date));
  for (const post of sorted) {
    children[`${post.slug}.md`] = file(() => <BlogTeaser post={post} />);
  }
  return dir(children);
}

function buildTeamDir(): FsDir {
  const children: Record<string, FsNode> = {};
  for (const member of TEAM) {
    children[`${member.slug}.md`] = file(() => <MemberCard member={member} />);
  }
  return dir(children);
}

function buildEngagementsDir(): FsDir {
  const children: Record<string, FsNode> = {
    "README.md": file(EngagementsReadme),
  };
  for (const e of ENGAGEMENTS) {
    const inner: Record<string, FsNode> = {
      "README.md": file(() => <EngagementOverview e={e} />),
    };
    for (const w of e.workstreams) {
      inner[`${w.slug}.md`] = file(() => <WorkstreamContent e={e} w={w} />);
    }
    children[e.slug] = dir(inner);
  }
  const past: Record<string, FsNode> = {};
  for (const [year, companies] of Object.entries(PAST)) {
    const yearChildren: Record<string, FsNode> = {};
    for (const company of companies) {
      yearChildren[`${company.slug}.md`] = file(() => (
        <PastCompanyCard company={company} year={year} />
      ));
    }
    past[year] = dir(yearChildren);
  }
  children.past = dir(past);
  return dir(children);
}

export const ROOT: FsDir = dir({
  "about.md": file(AboutContent),
  "model.md": file(ModelContent),
  engagements: buildEngagementsDir(),
  team: buildTeamDir(),
  blog: buildBlogDir(),
  "apply.md": file(ApplyContent),
  "contact.md": file(ContactContent),
});

export { resolvePath };

export function getNode(path: string): FsNode | null {
  const parts = splitPath(path);
  let node: FsNode = ROOT;
  for (const part of parts) {
    if (node.kind !== "dir") return null;
    const child: FsNode | undefined = node.children[part];
    if (!child) return null;
    node = child;
  }
  return node;
}

export function listDir(
  path: string,
): { name: string; isDir: boolean }[] | null {
  const node = getNode(path);
  if (!node || node.kind !== "dir") return null;
  return Object.entries(node.children).map(([name, child]) => ({
    name,
    isDir: child.kind === "dir",
  }));
}

export function formatPrompt(cwd: string): string {
  if (cwd === "/" || cwd === "") return "~";
  return "~" + cwd;
}
