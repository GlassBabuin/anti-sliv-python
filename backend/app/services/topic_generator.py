"""
Topic Generator — generates realistic EGE essay topics by subject.
"""

import random

from app.services.argument_bank import ALL_ARGUMENTS

SUBJECT_TEMPLATES = {
    "russian": [
        "Каждый человек хотя бы раз задумывался о том, {theme}.",
        "Почему люди иногда выбирают путь, который ведёт к разрушению?",
        "В чём заключается истинное величие человека?",
        "Что делает человека по-настоящему счастливым?",
        "Всегда ли цель оправдывает средства?",
        "Как связаны свобода и ответственность?",
    ],
    "literature": [
        "Как литература помогает понять природу человека?",
        "Почему конфликт ценностей остаётся центральной темой искусства?",
        "Можно ли назвать героя по-настоящему свободным?",
        "Как произведения русской классики раскрывают проблему нравственного выбора?",
    ],
    "social_studies": [
        "Почему личная ответственность важна для общества?",
        "Как соотносятся свобода личности и интересы государства?",
        "Всегда ли закон и справедливость совпадают?",
        "Почему гражданская активность влияет на будущее страны?",
    ],
    "history": [
        "Почему важно изучать причины исторических событий, а не только их последствия?",
        "Как роль личности влияет на ход истории?",
        "Можно ли избежать повторения исторических ошибок?",
        "Почему реформы нередко вызывают сопротивление общества?",
    ],
    "english": [
        "Why is personal responsibility important in modern society?",
        "Can technology improve human relationships?",
        "What makes a person morally strong?",
        "Why do people need historical memory?",
    ],
}

THEMES = [
    "какова истинная цена человеческой жизни",
    "можно ли простить предательство",
    "что важнее — правда или спокойствие",
    "способен ли один человек изменить мир",
    "где граница между смелостью и безрассудством",
]



def generate_topic(subject: str = "russian", difficulty: str = "medium") -> dict:
    """Generate a single EGE-style topic."""
    templates = SUBJECT_TEMPLATES.get(subject, SUBJECT_TEMPLATES["russian"])
    template = random.choice(templates)
    theme = random.choice(THEMES)
    title = template.format(theme=theme) if "{theme}" in template else template
    argument = random.choice(ALL_ARGUMENTS)

    snippet_prefix = {
        "russian": "Размышляя над этим вопросом, автор обращается к истории, которая может служить примером.",
        "literature": "Автор текста связывает проблему с конфликтом характеров и нравственным выбором героев.",
        "social_studies": "Автор рассматривает проблему через призму общественных отношений, права и ответственности.",
        "history": "Автор обращается к историческим примерам, чтобы показать причины и последствия человеческих решений.",
        "english": "The author reflects on the issue through an example that reveals human values and choices.",
    }.get(subject, "Автор рассматривает проблему через конкретный пример.")

    text_snippet = (
        f"{title} {snippet_prefix} "
        f"«{argument.description[:140]}...» "
        f"Этот пример подводит к размышлению о том, какие ценности определяют позицию человека."
    )

    hints = [
        f"Подумай, как тема связана с понятием «{argument.problem_keywords[0]}»",
        f"Подбери аргумент из источника: {argument.source}",
        "Сформулируй чёткую позицию и приведи объяснение связи аргумента с проблемой",
    ]

    return {
        "subject": subject,
        "topic": title,
        "text_snippet": text_snippet,
        "hints": hints,
        "difficulty": difficulty,
        "suggested_argument": {
            "title": argument.title,
            "source": argument.source,
            "keywords": argument.problem_keywords[:3],
        },
    }



def generate_topics(count: int = 5, difficulty: str = "medium", subject: str = "russian") -> list[dict]:
    """Generate multiple EGE-style topics."""
    topics: list[dict] = []
    seen: set[str] = set()

    while len(topics) < count and len(seen) < 100:
        topic = generate_topic(subject=subject, difficulty=difficulty)
        if topic["topic"] not in seen:
            seen.add(topic["topic"])
            topics.append(topic)

    return topics
