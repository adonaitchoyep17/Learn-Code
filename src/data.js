// Mets tes images dans /public et renseigne `image: "/mon-image.jpg"` ; sinon un dégradé est utilisé.
export const COURSES = [
  { id: "web", title: "Introduction au Développement Web", cat: "Développement Web", icon: "🌐", level: "Débutant", weeks: 4, hue: 215,
    text: "Apprenez les bases du HTML, CSS et JavaScript pour créer vos premiers sites web.",
    modules: [
      { title: "Introduction au HTML", text: "HTML est le langage de balisage standard pour créer des pages web. Il décrit la structure d'une page web en utilisant un balisage constitué d'éléments HTML.",
        links: [["Guide HTML Mozilla", "https://developer.mozilla.org/fr/docs/Learn/HTML"], ["Tutoriel HTML de W3Schools", "https://www.w3schools.com/html/"]] },
      { title: "Stylisation avec CSS", text: "CSS (Feuilles de style en cascade) est utilisé pour décrire la présentation d'un document écrit en HTML. CSS décrit comment les éléments HTML doivent être affichés.",
        links: [["Guide CSS Mozilla", "https://developer.mozilla.org/fr/docs/Learn/CSS"], ["Guide CSS Flexbox", "https://css-tricks.com/snippets/css/a-guide-to-flexbox/"]] },
      { title: "Interactivité avec JavaScript", text: "JavaScript est un langage de programmation qui permet d'implémenter des fonctionnalités complexes sur les pages web.",
        links: [["JavaScript.info", "https://javascript.info/"], ["Guide JavaScript de MDN", "https://developer.mozilla.org/fr/docs/Web/JavaScript/Guide"]] },
    ] },
  { id: "python", title: "Python pour les débutants", cat: "Programmation", icon: "💻", level: "Débutant", weeks: 6, hue: 150, text: "Découvrez la programmation avec Python, un langage simple et puissant." },
  { id: "marketing", title: "Fondements du marketing numérique", cat: "Marketing", icon: "📈", level: "Intermédiaire", weeks: 8, hue: 30, text: "Maîtrisez les bases du marketing numérique et des stratégies en ligne." },
  { id: "ia-gen", title: "Qu'est-ce que l'IA générative ?", cat: "Intelligence Artificielle", icon: "🎯", level: "Débutant", weeks: 3, hue: 285, text: "Ce cours certifié gratuit de Google explique l'IA générative en termes simples. Parfait pour les débutants, aucune connaissance en programmation n'est requise." },
  { id: "llm", title: "Introduction aux Grands Modèles de Langage (LLM)", cat: "Intelligence Artificielle", icon: "🎯", level: "Intermédiaire", weeks: 4, hue: 320, text: "Découvrez le fonctionnement des LLM (comme ChatGPT) et leur importance. Formation certifiée gratuite de Google." },
  { id: "ml", title: "Introduction à l'apprentissage automatique", cat: "Science des données", icon: "🎯", level: "Intermédiaire", weeks: 6, hue: 40, text: "Faites des prédictions à partir de données et explorez l'IA éthique avec cette formation Google." },
  { id: "ia-cloud", title: "Appliquer les Principes de l'IA avec Google Cloud", cat: "Cloud", icon: "🎯", level: "Intermédiaire", weeks: 5, hue: 195, text: "Découvrez comment Google applique l'IA responsable dans la pratique et les principes éthiques." },
  { id: "ai-essentials", title: "Google AI Essentials", cat: "Productivité IA", icon: "🎯", level: "Débutant", weeks: 4, hue: 265, text: "Utilisez l'IA pour réfléchir, écrire plus vite et être plus productif. Formation certifiée via Coursera." },
  { id: "cloud", title: "Introduction au Cloud Computing", cat: "Cloud", icon: "🎯", level: "Débutant", weeks: 3, hue: 170, text: "Comprendre le cloud et pourquoi il est essentiel à l'IA. Formation Google pour débutants." },
  { id: "ia-resp", title: "Introduction à l'IA Responsable", cat: "Éthique IA", icon: "🎯", level: "Intermédiaire", weeks: 4, hue: 330, text: "Apprenez à créer des systèmes d'IA plus sûrs et plus inclusifs avec cette formation Google." },
  { id: "bases", title: "Les Bases du Code", cat: "Programmation", icon: "💻", level: "Débutant", weeks: 5, hue: 55, text: "Une introduction à la programmation et à la logique pour les débutants. Parfait pour commencer votre parcours de développeur." },
  { id: "cloud-fond", title: "Fondements du Cloud Computing", cat: "Cloud", icon: "🎯", level: "Intermédiaire", weeks: 8, hue: 205, text: "Plongez dans le cloud, le Big Data et le ML — dans un seul cours complet Google Cloud." },
  { id: "vertex", title: "Conception de prompts dans Vertex AI", cat: "IA Avancée", icon: "🎯", level: "Avancé", weeks: 3, hue: 275, text: "Maîtrisez de meilleurs prompts et utilisez Gemini efficacement pour des résultats optimaux." },
];
export const thumb = (c) => c.image ? { backgroundImage: `url(${c.image})` } : { backgroundImage: `linear-gradient(135deg,hsl(${c.hue} 65% 28%),hsl(${(c.hue + 60) % 360} 70% 12%))` };
export const levelClass = (l) => ({ "Débutant": "lv-ok", "Intermédiaire": "lv-mid", "Avancé": "lv-hi" })[l];
