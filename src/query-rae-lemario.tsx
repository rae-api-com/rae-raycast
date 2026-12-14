import { useState } from "react";
import { List, Icon, ActionPanel, Action } from "@raycast/api";
import { showFailureToast } from "@raycast/utils";
import { LemarioPage, searchLemario } from "./api/rae";
import { WordLoader } from "./components/WordLoader";

export default function Command() {
  const [isLoading, setIsLoading] = useState(false);
  const [page, setPage] = useState<LemarioPage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (text: string) => {
    if (!text.trim()) {
      setPage(null);
      setError(null);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      setPage(await searchLemario(text.trim()));
    } catch (e) {
      setPage(null);
      setError(String(e));
      showFailureToast(e, { title: "Could not search by pattern" });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <List
      isLoading={isLoading}
      onSearchTextChange={(text) => {
        handleSearch(text);
      }}
      searchBarPlaceholder="Pattern, e.g. c_s_ or *ción"
      throttle
    >
      {error ? (
        <List.EmptyView
          icon={Icon.ExclamationMark}
          title="Invalid pattern"
          description="Use letters, _ for one letter and * for any run of letters."
        />
      ) : !page ? (
        <List.EmptyView
          icon={Icon.MagnifyingGlass}
          title="Search words by pattern"
          description="_ is one letter and * any run of letters."
        />
      ) : page.words.length === 0 ? (
        <List.EmptyView icon={Icon.MagnifyingGlass} title="No word matches" />
      ) : (
        <List.Section title={`${page.words.length} of ${page.total} words`}>
          {page.words.map(({ word, difficulty }) => (
            <List.Item
              key={word}
              id={word}
              title={word}
              accessories={difficulty ? [{ tag: difficulty.replace("_", " ") }] : []}
              actions={
                <ActionPanel>
                  <Action.Push title="View Details" target={<WordLoader word={word} />} />
                  <Action.CopyToClipboard title="Copy Word" content={word} />
                </ActionPanel>
              }
            />
          ))}
        </List.Section>
      )}
    </List>
  );
}
