import type { LocalString, ContestContent, OptionContent, ContestArg } from "@/types";
import { getOptions, getOption, withLongText } from "@/examples/option";

const description: LocalString = {
  ar: "<p>هذا وصف...</p>",
  ca: "<p>Aquesta és una descripció...</p>",
  da: "<p>Dette er en beskrivelse...</p>",
  de: "<p>Dies ist eine Beschreibung...</p>",
  en: "<p>This is a description...</p>",
  es: "<p>Esta es una descripción...</p>",
  fi: "<p>Tämä on kuvaus...</p>",
  fr: "<p>Ceci est une description...</p>",
  is: "<p>Þetta er lýsing...</p>",
  nl: "<p>Dit is een beschrijving...</p>",
  pl: "<p>To jest opis...</p>",
  pt: "<p>Esta é uma descrição...</p>",
  ro: "<p>Aceasta este o descriere...</p>",
  ru: "<p>Это описание...</p>",
  sv: "<p>Detta är en beskrivning...</p>",
};

const question: LocalString = {
  ar: "لمن يقرع الجرس؟",
  ca: "Per a qui sona el timbre?",
  da: "For hvem ringer klokken?",
  de: "Für wen läutet die Glocke?",
  en: "For whom does the bell toll?",
  es: "¿Por quién doblan las campanas?",
  fi: "Kenelle kellot soivat?",
  fr: "Pour qui sonne le glas ?",
  is: "Fyrir hvern hringir bjallan?",
  nl: "Voor wie luidt de bel?",
  pl: "Dla kogo bije dzwon?",
  pt: "Por quem dobra o sino?",
  ro: "Pentru cine bate clopotul?",
  ru: "По кому звонит колокол?",
  sv: "För vem klämtar klockan?",
};

const getContestOptions = (args: ContestArg[]): OptionContent[] => {
  const options = getBaseOptions(args);
  if (!args.includes("long_text")) return options;
  return options.map((option) => ({
    ...option,
    title: withLongText(option.title),
    children: option.children?.map((child) => ({ ...child, title: withLongText(child.title) })),
  }));
};

const getBaseOptions = (args: ContestArg[]): OptionContent[] => {
  if (args.includes("gallery_short")) return getOptions(["gallery"], 2);
  if (args.includes("gallery_parents")) return getOptions(["gallery_parents"], 2);
  if (args.includes("gallery")) return getOptions(["gallery"], 9);
  else if (args.includes("children_options")) return getOptions(["selectable", "children"], 3);
  else if (args.includes("write_in"))
    return [...getOptions(["selectable"], 3), getOption(["selectable", "write_in"], 4)];
  else if (args.includes("color_options")) return getOptions(["selectable", "color"], 3);
  else if (args.includes("complete_options"))
    return getOptions(["selectable", "description", "image"], 3);
  else if (args.includes("many_options")) return getOptions(["selectable"], 8);
  else if (args.includes("many")) return getOptions(["selectable"], 100);
  else return getOptions(["selectable"], 3);
};

const getVotesAllowedPerOption = (args: ContestArg[]) => {
  if (args.includes("quadratic_voting")) return 6;
  else if (args.includes("multiple_votes_lg")) return 10;
  else if (args.includes("multiple_votes_sm")) return 5;
  else return 1;
};

const getMaxMarks = (args: ContestArg[]) => {
  if (args.includes("quadratic_voting")) return 100;
  else if (args.includes("many_options")) return 10;
  else if (args.includes("multiple_votes_lg")) return 10;
  else if (args.includes("multiple_votes_sm")) return 5;
  else if (args.includes("multi") || args.includes("ranked")) return 3;
  else return 1;
};

const getContest = (args: ContestArg[]): ContestContent => {
  const title: LocalString = {
    ar: "مثال الاقتراع",
    ca: "Exemple de papereta",
    da: "Eksempel valgseddel",
    de: "Beispielwahlzettel",
    en: "Example ballot",
    es: "Boleta de ejemplo",
    fi: "Esimerkkiäänestys",
    fr: "Exemple de bulletin de vote",
    is: "Dæmi um atkvæðagreiðslu",
    nl: "Voorbeeld stembiljet",
    pl: "Przykładowa karta do głosowania",
    pt: "Cédula de exemplo",
    ro: "Exemplu de vot",
    ru: "Пример бюллетеня",
    sv: "Exempel omröstning",
  };

  return {
    reference: "exampleContest",
    title: args.includes("long_text") ? withLongText(title) : title,
    description: args.includes("description") ? description : {},
    question: args.includes("question") ? question : {},
    collapsable: args.includes("collapsable"),
    collapseDefault: args.includes("collapse_default"),
    searchForm: args.includes("search_form"),
    randomizeOptions: args.includes("randomize"),
    blankOptionColor: args.includes("color_options") ? "#BB22FF" : "",
    mode:
      args.includes("gallery") || args.includes("gallery_parents") || args.includes("gallery_short")
        ? "gallery"
        : "list",
    markingType: {
      maxPiles: args.includes("disallow_splitting") ? 1 : undefined,
      votesAllowedPerOption: getVotesAllowedPerOption(args),
      blankSubmission:
        args.includes("blank") || args.includes("gallery_parents") ? "active_choice" : "disabled",
      minMarks: 1,
      maxMarks: getMaxMarks(args),
      voteVariation: args.includes("ranked") ? "ranked" : "normal",
      encoding: { codeSize: 1, maxSize: 1, cryptogramCount: 1 },
      quadraticVoting: args.includes("quadratic_voting"),
      quadraticVotingVoiceCredits: args.includes("quadratic_voting") ? 100 : undefined,
    },
    resultType: { name: "regular" },
    options: getContestOptions(args),
    displayScrollToBottomBtn: args.includes("many"),
    customRulesets: args.includes("belgian_rules") ? ["belgian_ballot_rules"] : undefined,
    multipleVotingInterface:
      args.includes("quadratic_voting") || args.includes("counter") ? "counter" : "crosses",
  };
};

export default getContest;
