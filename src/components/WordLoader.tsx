import { useEffect, useState } from "react";
import { Detail } from "@raycast/api";
import { showFailureToast } from "@raycast/utils";
import { searchWord, WordEntry } from "../api/rae";
import { WordDetail } from "./WordDetail";

// Detail view of a word known only by its spelling: it loads the entry first.
export function WordLoader({ word }: { word: string }) {
  const [wordEntry, setWordEntry] = useState<WordEntry | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    searchWord(word)
      .then(setWordEntry)
      .catch((e) => {
        setError(String(e));
        showFailureToast(e, { title: "Could not load requested word" });
      });
  }, [word]);

  if (error) {
    return <Detail markdown={`# ${word}\n\n${error}`} />;
  }
  if (!wordEntry) {
    return <Detail isLoading markdown={`# ${word}`} />;
  }
  return <WordDetail wordEntry={wordEntry} />;
}
