from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models import Product


SEED_PRODUCTS = [
    ("roasted-ragi-jaggery-laddu", "Roasted Ragi & Jaggery Laddu", "Millet Laddus", "Finger millet, pure cow ghee, organic jaggery and cardamom, gently roasted and rolled by hand.", ["Finger millet (ragi)", "Pure cow ghee", "Organic jaggery", "Cardamom"], "organic-jaggery", ["Roasted millet", "Hand-rolled"], True),
    ("jowar-dry-fruit-laddu", "Jowar & Dry-Fruit Laddu", "Millet Laddus", "A hearty sorghum laddu with a generous mix of nuts and a soft jaggery sweetness.", ["Jowar (sorghum)", "Almond", "Cashew", "Jaggery", "Ghee"], "organic-jaggery", ["Millet rich", "Nutty"], True),
    ("bajra-sesame-winter-laddu", "Bajra & Sesame Winter Laddu", "Millet Laddus", "Pearl millet and toasted sesame come together in a warming traditional winter sweet.", ["Bajra (pearl millet)", "Sesame", "Jaggery", "Ghee"], "organic-jaggery", ["Winter favourite", "Toasted sesame"], False),
    ("multi-millet-energy-laddu", "Multi-Millet Energy Laddu", "Millet Laddus", "A blend of ragi, jowar, bajra and foxtail millet with dates and nuts.", ["Ragi", "Jowar", "Bajra", "Foxtail millet", "Dates", "Almond"], "date-sweetened", ["Four millets", "Date sweetened"], True),
    ("mixed-seed-nut-laddu", "Signature Mixed Seed & Nut Laddu", "Dry-Fruit & Seed Laddus", "A signature combination of nuts and toasted seeds bound with dates and jaggery.", ["Almond", "Cashew", "Sunflower seed", "Watermelon seed", "Pumpkin seed", "Dates", "Jaggery"], "date-sweetened", ["Seed rich", "No refined sugar"], True),
    ("flaxseed-almond-laddu", "Roasted Flaxseed & Almond Laddu", "Dry-Fruit & Seed Laddus", "Roasted alsi and almond make a deeply nutty bite with natural date sweetness.", ["Flaxseed (alsi)", "Almond", "Dates", "Ghee"], "date-sweetened", ["Roasted flax", "Date sweetened"], False),
    ("fig-walnut-sugar-free-laddu", "Fig & Walnut Sugar-Free Laddu", "Dry-Fruit & Seed Laddus", "A soft fruit-and-nut roll sweetened with figs, with no added sugar.", ["Dried fig (anjeer)", "Walnut", "Almond", "Cardamom"], "date-sweetened", ["No added sugar", "Fruit sweetened"], True),
    ("dates-pistachio-cashew-crunch", "Dates, Pistachio & Cashew Crunch", "Dry-Fruit & Seed Laddus", "Chewy dates, crunchy cashews and pistachio pieces in a festive bite.", ["Dates", "Pistachio", "Cashew", "Pumpkin seed"], "date-sweetened", ["Date sweetened", "Crunchy"], False),
    ("pure-ghee-besan-laddu", "Pure Ghee Besan Laddu", "Traditional Indian Sweets", "Slow-roasted gram flour, ghee and sugar make this a much-loved classic.", ["Gram flour (besan)", "Pure ghee", "Sugar", "Cardamom"], "classic", ["Traditional recipe", "Pure ghee"], True),
    ("sunnundalu", "Sunnundalu", "Traditional Indian Sweets", "Roasted urad dal and jaggery ground together with a little ghee.", ["Urad dal", "Jaggery", "Ghee", "Cardamom"], "organic-jaggery", ["Andhra classic", "Protein from dal"], False),
    ("dry-fruit-mysore-pak", "Dry-Fruit Mysore Pak", "Traditional Indian Sweets", "A rich, crumbly Mysore pak with roasted nuts folded through.", ["Gram flour", "Ghee", "Sugar", "Almond", "Cashew"], "classic", ["Ghee rich", "Festive sweet"], False),
    ("kaju-katli-badam-barfi", "Kaju Katli & Badam Barfi", "Traditional Indian Sweets", "A festive assortment of cashew katli and almond barfi.", ["Cashew", "Almond", "Sugar", "Cardamom"], "classic", ["Assorted box", "Festive favourite"], True),
    ("boondi-motichoor-laddu", "Boondi & Motichoor Ghee Laddus", "Traditional Indian Sweets", "Fine boondi pearls and fragrant ghee shaped into celebration-ready laddus.", ["Gram flour", "Sugar", "Ghee", "Cardamom"], "classic", ["Celebration sweet", "Made to order"], False),
    ("pistachio-kunafa-dark-chocolate", "Pistachio Kunafa Dark Chocolate Bar", "Homemade & Kunafa Chocolates", "Tempered dark chocolate filled with pistachio cream and crisp roasted kataifi pastry.", ["Dark chocolate", "Pistachio", "Kataifi pastry", "Butter"], "classic", ["Pistachio kunafa", "Handcrafted"], True),
    ("milk-chocolate-kunafa-squares", "Milk Chocolate Kunafa Squares", "Homemade & Kunafa Chocolates", "Creamy milk chocolate squares with crisp kunafa strands and pistachio.", ["Milk chocolate", "Kataifi pastry", "Pistachio"], "classic", ["Bite size", "Kunafa crunch"], False),
    ("almond-sea-salt-chocolate-bark", "Almond & Sea Salt Dark Chocolate Bark", "Homemade & Kunafa Chocolates", "Dark chocolate bark scattered with roasted almonds and a touch of sea salt.", ["Dark chocolate", "Roasted almond", "Sea salt"], "classic", ["Sweet and salty", "Hand finished"], False),
    ("fruit-nut-assorted-chocolates", "Fruit & Nut Assorted Chocolate Box", "Homemade & Kunafa Chocolates", "An assortment of handmade chocolates with fruit, roasted nuts and rich cocoa.", ["Chocolate", "Almond", "Cashew", "Dried cranberry", "Raisin"], "classic", ["Assorted box", "Gifting favourite"], True),
]


def seed_products(db: Session) -> None:
    existing = set(db.scalars(select(Product.slug)).all())
    for index, row in enumerate(SEED_PRODUCTS):
        slug, name, category, description, ingredients, sweetener, highlights, featured = row
        if slug in existing:
            continue
        db.add(Product(
            slug=slug,
            name=name,
            category=category,
            description=description,
            ingredients=ingredients,
            highlights=highlights,
            sweetener=sweetener,
            variants={"250g": 299 + index * 10, "500g": 549 + index * 20, "1kg": 999 + index * 35},
            image_url=f"https://images.unsplash.com/photo-{['1605197161470-5d5e8162d3b7','1604495772376-9657f0035eb5','1606313564200-e75d5e30476c','1548907040-4d42f7b4b0bb'][index % 4]}?auto=format&fit=crop&w=900&q=85",
            image_gallery=[f"https://images.unsplash.com/photo-{['1605197161470-5d5e8162d3b7','1604495772376-9657f0035eb5','1606313564200-e75d5e30476c','1548907040-4d42f7b4b0bb'][(index + offset) % 4]}?auto=format&fit=crop&w=900&q=85" for offset in range(3)],
            alt_text=f"{name}, handmade Indian sweet from VKR Foods",
            shelf_life="Freshly made in small batches. See pack label for best-before date.",
            stock=25,
            featured=featured,
        ))
    db.commit()

