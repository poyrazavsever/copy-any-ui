/**
 * The fourteen allergens that food labels in the EU must name (Regulation 1169/2011, Annex II).
 * `words` is what the check looks for; a plural s is always allowed.
 */
export const ALLERGENS = [
  {
    id: "gluten",
    name: "Cereals containing gluten",
    short: "gluten",
    like: "Wheat, rye, oats",
    words:
      "gluten wheat wholewheat wheatgerm rye barley oat oatmeal spelt kamut khorasan durum semolina couscous bulgur farro emmer einkorn triticale freekeh seitan malt malted rusk breadcrumb",
  },
  {
    id: "crustaceans",
    name: "Crustaceans",
    short: "crustaceans",
    like: "Prawns, crab",
    words: "crustacean prawn shrimp crab lobster crayfish langoustine scampi krill shellfish",
  },
  {
    id: "eggs",
    name: "Eggs",
    short: "eggs",
    like: "Also mayonnaise",
    words: "egg albumen albumin ovalbumin mayonnaise meringue",
  },
  {
    id: "fish",
    name: "Fish",
    short: "fish",
    like: "Cod, anchovies",
    words:
      "fish cod haddock tuna salmon anchovy anchovies sardine mackerel pollock herring trout hake plaice halibut tilapia surimi",
  },
  {
    id: "peanuts",
    name: "Peanuts",
    short: "peanuts",
    like: "Groundnuts",
    words: "peanut groundnut ground_nut monkey_nut arachis",
  },
  {
    id: "soybeans",
    name: "Soybeans",
    short: "soya",
    like: "Tofu, lecithin",
    words: "soy soya soybean soyabean tofu edamame tempeh miso tamari",
  },
  {
    id: "milk",
    name: "Milk",
    short: "milk",
    like: "Butter, whey",
    words:
      "milk dairy butter buttermilk butterfat butteroil cream crème creme cheese cheddar mozzarella parmesan feta ricotta mascarpone yogurt yoghurt whey casein caseinate lactose ghee curd quark",
  },
  {
    id: "nuts",
    name: "Nuts",
    short: "nuts",
    like: "Almonds, pecans",
    words:
      "nut almond hazelnut walnut cashew pecan brazil_nut brazil pistachio macadamia queensland_nut marzipan praline frangipane gianduja",
  },
  {
    id: "celery",
    name: "Celery",
    short: "celery",
    like: "Also celeriac",
    words: "celery celeriac",
  },
  {
    id: "mustard",
    name: "Mustard",
    short: "mustard",
    like: "Seeds and oil",
    words: "mustard",
  },
  {
    id: "sesame",
    name: "Sesame seeds",
    short: "sesame",
    like: "Tahini, houmous",
    words: "sesame_seed sesame tahini tahina houmous hummus halva",
  },
  {
    id: "sulphites",
    name: "Sulphur dioxide and sulphites",
    short: "sulphites",
    like: "E220 to E228",
    words:
      "sulphur_dioxide sulfur_dioxide sulphite sulfite bisulphite bisulfite metabisulphite metabisulfite e220 e221 e222 e223 e224 e225 e226 e227 e228",
  },
  {
    id: "lupin",
    name: "Lupin",
    short: "lupin",
    like: "Flour and seeds",
    words: "lupin lupine",
  },
  {
    id: "molluscs",
    name: "Molluscs",
    short: "molluscs",
    like: "Mussels, squid",
    words:
      "mollusc mollusk mussel oyster squid calamari clam scallop cockle whelk octopus cuttlefish abalone snail shellfish",
  },
] as const;

export type AllergenId = (typeof ALLERGENS)[number]["id"];
