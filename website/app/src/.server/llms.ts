import { Docs } from "./docs";

export async function getFullLLMDocs() {
    const docsContents = await Docs.getAllDocContents();
    const docsContentsString = docsContents.join("\n");

    return `<SYSTEM>This is the full developer documentation for Dreamy UI.</SYSTEM>
   
${docsContentsString}`;
}
