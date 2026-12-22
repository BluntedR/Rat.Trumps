// Original character records with six fixed STATS in display order.
const RATS = [
  {
    "id": "001",
    "name": "Crumb",
    "rarity": "Common",
    "role": "Baker",
    "file": "art/rats/001.webp",
    "name_ru": "Крошка",
    "rarity_ru": "Обычная",
    "role_ru": "Пекарь",
    "stats": [
      21,
      30,
      17,
      27,
      6,
      24
    ]
  },
  {
    "id": "002",
    "name": "Grub",
    "rarity": "Common",
    "role": "Mushroom forager",
    "file": "art/rats/002.webp",
    "name_ru": "Грибник",
    "rarity_ru": "Обычная",
    "role_ru": "Собиратель грибов",
    "stats": [
      14,
      31,
      26,
      12,
      23,
      38
    ]
  },
  {
    "id": "003",
    "name": "Soot",
    "rarity": "Common",
    "role": "Blacksmith",
    "file": "art/rats/003.webp",
    "name_ru": "Сажа",
    "rarity_ru": "Обычная",
    "role_ru": "Кузнец",
    "stats": [
      86,
      42,
      18,
      53,
      4,
      24
    ]
  },
  {
    "id": "004",
    "name": "Midge",
    "rarity": "Common",
    "role": "Beekeeper",
    "file": "art/rats/004.webp",
    "name_ru": "Мошка",
    "rarity_ru": "Обычная",
    "role_ru": "Пчеловод",
    "stats": [
      25,
      46,
      40,
      36,
      22,
      44
    ]
  },
  {
    "id": "005",
    "name": "Scuttle",
    "rarity": "Common",
    "role": "Village courier",
    "file": "art/rats/005.webp",
    "name_ru": "Шустрик",
    "rarity_ru": "Обычная",
    "role_ru": "Почтальон",
    "stats": [
      21,
      32,
      98,
      14,
      5,
      39
    ]
  },
  {
    "id": "006",
    "name": "Nibble",
    "rarity": "Common",
    "role": "Cheesemaker",
    "file": "art/rats/006.webp",
    "name_ru": "Лакомка",
    "rarity_ru": "Обычная",
    "role_ru": "Сыровар",
    "stats": [
      37,
      48,
      28,
      40,
      8,
      45
    ]
  },
  {
    "id": "007",
    "name": "Dusty",
    "rarity": "Common",
    "role": "Potter",
    "file": "art/rats/007.webp",
    "name_ru": "Пылинка",
    "rarity_ru": "Обычная",
    "role_ru": "Гончар",
    "stats": [
      28,
      22,
      17,
      32,
      17,
      12
    ]
  },
  {
    "id": "008",
    "name": "Pip",
    "rarity": "Common",
    "role": "Folk musician",
    "file": "art/rats/008.webp",
    "name_ru": "Пип",
    "rarity_ru": "Обычная",
    "role_ru": "Бродячий музыкант",
    "stats": [
      12,
      37,
      46,
      16,
      31,
      69
    ]
  },
  {
    "id": "009",
    "name": "Stump",
    "rarity": "Common",
    "role": "Woodcutter",
    "file": "art/rats/009.webp",
    "name_ru": "Пенёк",
    "rarity_ru": "Обычная",
    "role_ru": "Дровосек",
    "stats": [
      76,
      17,
      27,
      42,
      2,
      43
    ]
  },
  {
    "id": "010",
    "name": "Smudge",
    "rarity": "Common",
    "role": "Chimney sweep",
    "file": "art/rats/010.webp",
    "name_ru": "Клякса",
    "rarity_ru": "Обычная",
    "role_ru": "Трубочист",
    "stats": [
      19,
      20,
      52,
      23,
      9,
      38
    ]
  },
  {
    "id": "011",
    "name": "Flint",
    "rarity": "Common",
    "role": "Lamplighter",
    "file": "art/rats/011.webp",
    "name_ru": "Кремень",
    "rarity_ru": "Обычная",
    "role_ru": "Фонарщик",
    "stats": [
      32,
      36,
      34,
      32,
      42,
      28
    ]
  },
  {
    "id": "012",
    "name": "Muck",
    "rarity": "Common",
    "role": "Turnip farmer",
    "file": "art/rats/012.webp",
    "name_ru": "Замарашка",
    "rarity_ru": "Обычная",
    "role_ru": "Огородница",
    "stats": [
      35,
      22,
      17,
      31,
      3,
      29
    ]
  },
  {
    "id": "013",
    "name": "Button",
    "rarity": "Uncommon",
    "role": "Travelling tailor",
    "file": "art/rats/013.webp",
    "name_ru": "Пуговка",
    "rarity_ru": "Необычная",
    "role_ru": "Странствующая портниха",
    "stats": [
      36,
      55,
      59,
      46,
      29,
      53
    ]
  },
  {
    "id": "014",
    "name": "Snag",
    "rarity": "Uncommon",
    "role": "River hunter",
    "file": "art/rats/014.webp",
    "name_ru": "Коряга",
    "rarity_ru": "Необычная",
    "role_ru": "Речной охотник",
    "stats": [
      62,
      47,
      63,
      51,
      12,
      53
    ]
  },
  {
    "id": "015",
    "name": "Rust",
    "rarity": "Uncommon",
    "role": "Clockmaker",
    "file": "art/rats/015.webp",
    "name_ru": "Ржавчик",
    "rarity_ru": "Необычная",
    "role_ru": "Часовщик",
    "stats": [
      14,
      96,
      24,
      44,
      35,
      28
    ]
  },
  {
    "id": "016",
    "name": "Drip",
    "rarity": "Uncommon",
    "role": "Rain alchemist",
    "file": "art/rats/016.webp",
    "name_ru": "Капля",
    "rarity_ru": "Необычная",
    "role_ru": "Алхимик дождя",
    "stats": [
      48,
      62,
      47,
      45,
      65,
      56
    ]
  },
  {
    "id": "017",
    "name": "Gravel",
    "rarity": "Uncommon",
    "role": "Mountain guide",
    "file": "art/rats/017.webp",
    "name_ru": "Камешек",
    "rarity_ru": "Необычная",
    "role_ru": "Горный проводник",
    "stats": [
      58,
      36,
      51,
      73,
      11,
      45
    ]
  },
  {
    "id": "018",
    "name": "Thimble",
    "rarity": "Uncommon",
    "role": "Travelling apothecary",
    "file": "art/rats/018.webp",
    "name_ru": "Напёрсток",
    "rarity_ru": "Необычная",
    "role_ru": "Странствующая травница",
    "stats": [
      46,
      61,
      38,
      53,
      60,
      55
    ]
  },
  {
    "id": "019",
    "name": "Skulk",
    "rarity": "Uncommon",
    "role": "Midnight scout",
    "file": "art/rats/019.webp",
    "name_ru": "Тень",
    "rarity_ru": "Необычная",
    "role_ru": "Ночной разведчик",
    "stats": [
      53,
      54,
      79,
      39,
      15,
      55
    ]
  },
  {
    "id": "020",
    "name": "Scrap",
    "rarity": "Uncommon",
    "role": "Treasure merchant",
    "file": "art/rats/020.webp",
    "name_ru": "Искра",
    "rarity_ru": "Необычная",
    "role_ru": "Торговка сокровищами",
    "stats": [
      38,
      66,
      21,
      45,
      9,
      83
    ]
  },
  {
    "id": "021",
    "name": "Bramble",
    "rarity": "Rare",
    "role": "Royal archer",
    "file": "art/rats/021.webp",
    "name_ru": "Ежевика",
    "rarity_ru": "Редкая",
    "role_ru": "Королевская лучница",
    "stats": [
      65,
      59,
      77,
      66,
      25,
      62
    ]
  },
  {
    "id": "022",
    "name": "Mosswhisker",
    "rarity": "Rare",
    "role": "Woodland healer",
    "file": "art/rats/022.webp",
    "name_ru": "Мохоус",
    "rarity_ru": "Редкая",
    "role_ru": "Лесной целитель",
    "stats": [
      36,
      77,
      63,
      55,
      78,
      61
    ]
  },
  {
    "id": "023",
    "name": "Cheese Baron",
    "rarity": "Rare",
    "role": "Lord of the cellars",
    "file": "art/rats/023.webp",
    "name_ru": "Сырный барон",
    "rarity_ru": "Редкая",
    "role_ru": "Хозяин погребов",
    "stats": [
      61,
      58,
      14,
      76,
      23,
      97
    ]
  },
  {
    "id": "024",
    "name": "Reed",
    "rarity": "Rare",
    "role": "River swordsman",
    "file": "art/rats/024.webp",
    "name_ru": "Тростник",
    "rarity_ru": "Редкая",
    "role_ru": "Речной мечник",
    "stats": [
      74,
      47,
      88,
      62,
      16,
      60
    ]
  },
  {
    "id": "025",
    "name": "Thorn",
    "rarity": "Rare",
    "role": "Knight of the Rose",
    "file": "art/rats/025.webp",
    "name_ru": "Колючка",
    "rarity_ru": "Редкая",
    "role_ru": "Рыцарь Розы",
    "stats": [
      83,
      36,
      53,
      95,
      22,
      49
    ]
  },
  {
    "id": "026",
    "name": "Patch",
    "rarity": "Rare",
    "role": "Skyship captain",
    "file": "art/rats/026.webp",
    "name_ru": "Лоскут",
    "rarity_ru": "Редкая",
    "role_ru": "Капитан небесного корабля",
    "stats": [
      62,
      68,
      72,
      48,
      41,
      74
    ]
  },
  {
    "id": "027",
    "name": "Stormtail",
    "rarity": "Epic",
    "role": "Sky marshal",
    "file": "art/rats/027.webp",
    "name_ru": "Грозохвост",
    "rarity_ru": "Эпическая",
    "role_ru": "Маршал небес",
    "stats": [
      90,
      69,
      76,
      77,
      35,
      64
    ]
  },
  {
    "id": "028",
    "name": "Nightshade",
    "rarity": "Epic",
    "role": "Enchantress of moths",
    "file": "art/rats/028.webp",
    "name_ru": "Паслён",
    "rarity_ru": "Эпическая",
    "role_ru": "Повелительница мотыльков",
    "stats": [
      49,
      84,
      71,
      39,
      94,
      65
    ]
  },
  {
    "id": "029",
    "name": "Deepseer",
    "rarity": "Epic",
    "role": "Tide sage",
    "file": "art/rats/029.webp",
    "name_ru": "Глубиновидец",
    "rarity_ru": "Эпическая",
    "role_ru": "Мудрец приливов",
    "stats": [
      46,
      91,
      36,
      63,
      89,
      61
    ]
  },
  {
    "id": "030",
    "name": "Willow",
    "rarity": "Epic",
    "role": "Guardian of spring",
    "file": "art/rats/030.webp",
    "name_ru": "Ива",
    "rarity_ru": "Эпическая",
    "role_ru": "Хранительница весны",
    "stats": [
      60,
      68,
      65,
      87,
      82,
      52
    ]
  },
  {
    "id": "031",
    "name": "Ember King",
    "rarity": "Legendary",
    "role": "Sovereign of the sun",
    "file": "art/rats/031.webp",
    "name_ru": "Пламенный король",
    "rarity_ru": "Легендарная",
    "role_ru": "Владыка солнца",
    "stats": [
      99,
      75,
      31,
      92,
      85,
      42
    ]
  },
  {
    "id": "032",
    "name": "Lunara",
    "rarity": "Legendary",
    "role": "Queen of the moon",
    "file": "art/rats/032.webp",
    "name_ru": "Лунара",
    "rarity_ru": "Легендарная",
    "role_ru": "Владычица луны",
    "stats": [
      35,
      93,
      66,
      62,
      99,
      74
    ]
  }
].map(r => Object.freeze({...r, stats:Object.freeze(r.stats)}));
Object.freeze(RATS);
