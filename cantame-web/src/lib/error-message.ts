import type { TFunction } from "i18next";
import { isHttpError, NetworkError } from "./http-error";

// The API answers in English. These are the domain messages that need a specific explanation for the person.
const KNOWN_MESSAGES: Record<string, string> = {
  "There is no season in progress": "errors.noSeason",
  "You already have a serenade for the current season": "errors.serenadeExists",
  "The period to create serenades for this season has ended": "errors.creationClosed",
  "This serenade is no longer receiving dedications": "errors.notReceiving",
  "The dedications stay sealed until the serenade opens": "errors.sealed",
  "The song catalog is unavailable right now": "errors.catalogDown",
  "Your account is disabled": "errors.accountDisabled",
  "This portrait is archived and no longer changes": "errors.portraitArchived",
  "This portrait was already created: its songs can no longer be changed": "errors.portraitSealed",
  "This portrait has not been created yet": "errors.portraitNotSealed",
  "Only a portrait that has not been created yet can be discarded; archive the others": "errors.portraitNotDraft",
  "That song is already among your picks": "errors.ownSongAlreadyAdded",
  "You already sent that song to this portrait": "errors.songAlreadySent",
};

const KNOWN_PREFIXES: Array<[prefix: string, key: string]> = [
  ["Song with id", "errors.songNotFound"],
  ["You have no serenade", "errors.noSerenade"],
  ["You can have at most", "errors.portraitLimit"],
  ["Add at least", "errors.portraitNeedsSongs"],
  ["A portrait takes at most", "errors.ownSongLimit"],
  ["You can send at most", "errors.contributionLimit"],
  ["Portrait song", "errors.songNotFound"],
  ["Portrait ", "errors.portraitNotFound"],
];

export function describeError(error: unknown, t: TFunction): string {
  if (error instanceof NetworkError) return t("errors.network");
  if (!isHttpError(error)) return t("errors.unknown");

  const message = error.messages[0] ?? "";
  const known = KNOWN_MESSAGES[message] ?? KNOWN_PREFIXES.find(([prefix]) => message.startsWith(prefix))?.[1];
  if (known) return t(known);

  switch (error.status) {
    case 400:
      return t("errors.badRequest");
    case 401:
      return t("errors.unauthorized");
    case 403:
      return t("errors.forbidden");
    case 404:
      return t("errors.notFound");
    case 429:
      return t("errors.tooMany");
    default:
      return error.status >= 500 ? t("errors.server") : t("errors.unknown");
  }
}
