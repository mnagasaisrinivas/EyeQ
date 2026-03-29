import asyncio
import random


LABELS = ["Normal", "Dry AMD", "Wet AMD"]


async def predict(image_bytes: bytes) -> dict:
    await asyncio.sleep(1.0)

    winner_idx = random.randint(0, 2)
    winner = LABELS[winner_idx]

    probs = [round(random.uniform(2, 8), 2) for _ in LABELS]
    probs[winner_idx] = round(random.uniform(72, 95), 2)
    total = sum(probs)
    probs = [round((p / total) * 100, 2) for p in probs]

    return {
        "prediction": winner,
        "confidence": probs[winner_idx],
        "class_breakdown": [
            {"label": label, "probability": prob}
            for label, prob in zip(LABELS, probs, strict=False)
        ],
    }
