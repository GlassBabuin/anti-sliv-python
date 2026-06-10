"""
Topic Generator — generates realistic EGE essay topics using argument bank.
"""

import random
from app.services.argument_bank import ALL_ARGUMENTS, get_random_arguments


# EGE-style topic templates
TOPIC_TEMPLATES = [
    {
        "intro": "Каждый человек хотя бы раз задумывался о том,",
        "themes": [
            "какова истинная цена человеческой жизни",
            "можно ли простить предательство",
            "что важнее — правда или спокойствие",
            "способен ли один человек изменить мир",
            "где граница между смелостью и безрассудством",
        ],
    },
    {
        "intro": "Почему люди иногда выбирают путь, который ведёт к разрушению?",
        "themes": [],
    },
    {
        "intro": "В чём заключается истинное величие человека?",
        "themes": [],
    },
    {
        "intro": "Может ли наука заменить совесть?",
        "themes": [],
    },
    {
        "intro": "Почему так важно помнить прошлое?",
        "themes": [],
    },
    {
        "intro": "Что делает человека по-настоящему счастливым?",
        "themes": [],
    },
    {
        "intro": "Всегда ли цель оправдывает средства?",
        "themes": [],
    },
    {
        "intro": "Как связаны свобода и ответственность?",
        "themes": [],
    },
    {
        "intro": "Почему люди боятся быть собой?",
        "themes": [],
    },
    {
        "intro": "В чём сила и слабость современного общества?",
        "themes": [],
    },
]


def generate_topic(difficulty: str = "medium") -> dict:
    """Generate a single EGE-style topic."""
    template = random.choice(TOPIC_TEMPLATES)

    # Generate text snippet
    arg = random.choice(ALL_ARGUMENTS)

    if template["themes"]:
        theme = random.choice(template["themes"])
        text_snippet = f"{template['intro']} {theme} "
    else:
        text_snippet = f"{template['intro']} "

    # Add some filler text in the style of FIPI
    text_snippet += (
        f"Размышляя над этим вопросом, автор обращается к истории, "
        f"которая может служить примером. "
        f"«{arg.description[:100]}...» "
        f"Этот пример заставляет задуматься о том, "
        f"какие ценности определяют нашу жизнь и выбор."
    )

    # Generate hints
    hints = [
        f"Подумай о том, как {arg.problem_keywords[0]} связана с темой текста",
        f"Приведи пример из {arg.source}",
        f"Сформулируй свою позицию по проблеме",
    ]

    return {
        "topic": template["intro"],
        "text_snippet": text_snippet,
        "hints": hints,
        "difficulty": difficulty,
        "suggested_argument": {
            "title": arg.title,
            "source": arg.source,
            "keywords": arg.problem_keywords[:3],
        },
    }


def generate_topics(count: int = 5, difficulty: str = "medium") -> list[dict]:
    """Generate multiple EGE-style topics."""
    topics = []
    seen = set()

    for _ in range(count):
        topic = generate_topic(difficulty)
        if topic["topic"] not in seen:
            seen.add(topic["topic"])
            topics.append(topic)

    return topics