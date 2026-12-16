import { ReadmeContent } from "./readme-content";
import { loadGithubYear } from "@/lib/github";
import { indexMetadata } from "@/lib/metadata";

export const generateMetadata = indexMetadata("readme");

export default async function ReadmePage() {
  const github = await loadGithubYear();
  return <ReadmeContent github={github} />;
}
