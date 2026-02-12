// src/components/dummyDataItem.jsx

import ApplesImg from '../assets/Dragon Fruit.png';
import CarrotsImg from '../assets/Passion Fruit.png';
import AvocadoImg from '../assets/Star Fruit.png';
import BroccoliImg from '../assets/Persimmon.png';
import BananasImg from '../assets/Kiwano Melon.png';
import TomatoesImg from '../assets/Rambutan.png';
import PeppersImg from '../assets/Mangosteen.png';
import SpinachImg from '../assets/Pomelo.png';

import MilkImg from '../assets/Truffle Brie.png';
import EggsImg from '../assets/Aged Gouda.png';
import YogurtImg from '../assets/Smoked Blue.png';
import CheeseImg from '../assets/Himalayan Yak.png';
import PaneerImg from '../assets/Saffron Manchego.png';
import ButterImg from '../assets/Whiskey Cheddar.png';
import CreamImg from '../assets/Cave-Aged Gruyère.png';
import LassiImg from '../assets/Lavender Goat.png';

import CroissantImg from '../assets/Turkish Simit.png';
import BreadImg from '../assets/Sourdough Focaccia.png';
import MuffinImg from '../assets/Japanese Milk Bread.png';
import BagelImg from '../assets/Indian Naan.png';
import SconeImg from '../assets/Mexican Concha.png';
import DonutImg from '../assets/Swedish Limpa.png';
import BaguetteImg from '../assets/Moroccan Khobz.png';
import BriocheImg from '../assets/Ethiopian Injera.png';

import ChocolateImg from '../assets/Salted Caramel Truffles.png';
import ChocolateBarImg from '../assets/Single-Origin Chocolate Bar.png';
import BrittleImg from '../assets/Honeycomb Crunch Brittle.png';
import MarzipanImg from '../assets/Pistachio Marzipan Logs.png';
import CoffeeChocolateImg from '../assets/Espresso Bean Clusters.png';
import BonbonImg from '../assets/Raspberry Rose Bonbons.png';
import BarkImg from '../assets/Spiced Orange Chocolate Bark.png';
import HalvaImg from '../assets/Tahini Halva Squares.png';

export const groceryData = [
  {
    id: 1,
    name: "Fresh Vegetables",
    items: [
      { id: 101, name: "Dragon Fruit", price: 180, image: ApplesImg, description: "Tropical pink fruit with white flesh" },
      { id: 102, name: "Passion Fruit", price: 150, image: CarrotsImg, description: "Tangy tropical fruit with aromatic pulp" },
      { id: 103, name: "Star Fruit", price: 120, image: AvocadoImg, description: "Star-shaped yellow fruit with crisp texture" },
      { id: 104, name: "Persimmon", price: 140, image: BroccoliImg, description: "Sweet orange fruit with honey-like flavor" },
      { id: 105, name: "Kiwano Melon", price: 200, image: BananasImg, description: "Horned melon with vibrant green jelly" },
      { id: 106, name: "Rambutan", price: 160, image: TomatoesImg, description: "Hairy red fruit with translucent flesh" },
      { id: 107, name: "Mangosteen", price: 220, image: PeppersImg, description: "Purple fruit with snow-white segments" },
      { id: 108, name: "Pomelo", price: 110, image: SpinachImg, description: "Large citrus fruit with sweet-tart flavor" },
    ],
  },
  {
    id: 2,
    name: "Herbs & Seasonings",
    items: [
      { id: 201, name: "Truffle Brie", price: 480, image: MilkImg, description: "Creamy brie infused with black truffle" },
      { id: 202, name: "Aged Gouda", price: 420, image: EggsImg, description: "5-year aged Dutch cheese with caramel notes" },
      { id: 203, name: "Smoked Blue", price: 380, image: YogurtImg, description: "Blue cheese cold-smoked over hickory" },
      { id: 204, name: "Himalayan Yak", price: 650, image: CheeseImg, description: "Rare cheese from high-altitude yak milk" },
      { id: 205, name: "Saffron Manchego", price: 520, image: PaneerImg, description: "Spanish sheep cheese with saffron threads" },
      { id: 206, name: "Whiskey Cheddar", price: 450, image: ButterImg, description: "Sharp cheddar aged in whiskey barrels" },
      { id: 207, name: "Cave-Aged Gruyère", price: 490, image: CreamImg, description: "Swiss cheese aged in mountain caves" },
      { id: 208, name: "Lavender Goat", price: 380, image: LassiImg, description: "Fresh goat cheese with edible lavender" },
    ],
  },
  {
    id: 3,
    name: "Cuts & Sprouts",
    items: [
      { id: 301, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 302, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 303, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 304, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 305, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 306, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 307, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 308, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 4,
    name: "Exotics Fruits & Veggies",
    items: [
      {
        id: 401,
        name: "Salted Caramel Truffles",
        price: 320,
        image: ChocolateImg,
        description: "Dark chocolate ganache with sea salt caramel core"
      },
      {
        id: 402,
        name: "Single-Origin Chocolate Bar",
        price: 280,
        image: ChocolateBarImg,
        description: "72% Venezuelan dark chocolate, stone ground"
      },
      {
        id: 403,
        name: "Honeycomb Crunch Brittle",
        price: 190,
        image: BrittleImg,
        description: "Golden honeycomb enrobed in milk chocolate"
      },
      {
        id: 404,
        name: "Pistachio Marzipan Logs",
        price: 240,
        image: MarzipanImg,
        description: "Hand-rolled Sicilian pistachio marzipan"
      },
      {
        id: 405,
        name: "Espresso Bean Clusters",
        price: 210,
        image: CoffeeChocolateImg,
        description: "Dark chocolate covered arabica coffee beans"
      },
      {
        id: 406,
        name: "Raspberry Rose Bonbons",
        price: 260,
        image: BonbonImg,
        description: "White chocolate shells with raspberry-rose filling"
      },
      {
        id: 407,
        name: "Spiced Orange Chocolate Bark",
        price: 180,
        image: BarkImg,
        description: "Dark chocolate with candied orange and cardamom"
      },
      {
        id: 408,
        name: "Tahini Halva Squares",
        price: 220,
        image: HalvaImg,
        description: "Sesame halva with pistachios and dark chocolate"
      },
    ],
  },
  {
    id: 5,
    name: "Packaged Produce",
    items: [
      { id: 501, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 502, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 503, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 504, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 505, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 506, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 507, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 508, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 6,
    name: "Summer Specials",
    items: [
      { id: 601, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 602, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 603, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 604, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 605, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 606, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 607, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 608, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 7,
    name: "Winter Harvest",
    items: [
      { id: 701, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 702, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 703, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 704, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 705, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 706, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 707, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 708, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 8,
    name: "Spring Fresh",
    items: [
      { id: 801, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 802, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 803, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 804, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 805, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 806, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 807, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 808, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 9,
    name: "Autumn Deals",
    items: [
      { id: 901, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 902, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 903, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 904, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 905, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 906, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 907, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 908, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 10,
    name: "Limited Time Offers",
    items: [
      { id: 1001, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1002, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1003, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1004, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1005, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1006, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1007, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1008, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 11,
    name: "Seeds",
    items: [
      { id: 1101, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1102, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1103, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1104, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1105, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1106, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1107, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1108, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 12,
    name: "Plants",
    items: [
      { id: 1201, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1202, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1203, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1204, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1205, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1206, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1207, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1208, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 13,
    name: "Gardening Tools",
    items: [
      { id: 1301, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1302, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1303, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1304, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1305, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1306, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1307, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1308, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 14,
    name: "Farm Equipment",
    items: [
      { id: 1401, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1402, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1403, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1404, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1405, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1406, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1407, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1408, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 15,
    name: "Irrigation Systems",
    items: [
      { id: 1501, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1502, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1503, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1504, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1505, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1506, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1507, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1508, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 16,
    name: "Protective Gears",
    items: [
      { id: 1601, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1602, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1603, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1604, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1605, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1606, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1607, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1608, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 17,
    name: "Maintainace Tools",
    items: [
      { id: 1701, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1702, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1703, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1704, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1705, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1706, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1707, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1708, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
  {
    id: 18,
    name: "Organic Supplies",
    items: [
      { id: 1801, name: "Sourdough Focaccia", price: 120, image: BreadImg, description: "Italian olive oil bread with rosemary" },
      { id: 1802, name: "Turkish Simit", price: 90, image: CroissantImg, description: "Sesame-crusted circular bread" },
      { id: 1803, name: "Japanese Milk Bread", price: 150, image: MuffinImg, description: "Super-soft, pillowy shokupan" },
      { id: 1804, name: "Indian Naan", price: 70, image: BagelImg, description: "Tandoor-baked leavened flatbread" },
      { id: 1805, name: "Mexican Concha", price: 80, image: SconeImg, description: "Sweet bread with shell-patterned topping" },
      { id: 1806, name: "Swedish Limpa", price: 110, image: DonutImg, description: "Rye bread with orange zest and fennel" },
      { id: 1807, name: "Moroccan Khobz", price: 95, image: BaguetteImg, description: "Traditional semolina country bread" },
      { id: 1808, name: "Ethiopian Injera", price: 130, image: BriocheImg, description: "Sourdough flatbread with spongy texture" },
    ],
  },
];