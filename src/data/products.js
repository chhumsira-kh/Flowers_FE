const photo = (id, w=900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`
export const categories = [
  { name: 'Flowers', image: photo('photo-1490750967868-88aa4486c946', 500), key: 'Flowers' },
  { name: 'Compositions', image: photo('photo-1525310072745-f49212b5ac6d', 500), key: 'Compositions' },
  { name: 'Vases', image: photo('photo-1578500494198-246f612d3b3d', 500), key: 'Vases' }
]
export const products = [
  { id: 1, name: 'Powder Dream', price: 79, category: 'Compositions', tag: 'Bestseller', description: 'A dreamy arrangement of soft blush roses and delicate seasonal blooms, wrapped with care for a truly special moment.', image: photo('photo-1520763185298-1b434c919102') },
  { id: 2, name: 'Sonata', price: 62, category: 'Flowers', tag: 'Popular', description: 'Graceful garden roses and fresh greenery come together in a timeless, elegant bouquet.', image: photo('photo-1494972308805-463bc619d34e') },
  { id: 3, name: 'Petal Cloud', price: 49, category: 'Compositions', description: 'An airy cloud of pastel petals, thoughtfully gathered to brighten any room.', image: photo('photo-1523438885200-e635ba2c371e') },
  { id: 4, name: 'Raspberry Kiss', price: 42, category: 'Flowers', description: 'Rich pink and raspberry-toned flowers make a joyful, expressive gift.', image: photo('photo-1525310072745-f49212b5ac6d') },
  { id: 5, name: 'Morning Dew', price: 43, category: 'Flowers', description: 'Fresh, gentle blooms inspired by a quiet garden in the early morning.', image: photo('photo-1490750967868-88aa4486c946') },
  { id: 6, name: 'Violet Touch', price: 59, category: 'Compositions', description: 'A sophisticated mix of lilac hues and lush foliage with a soft romantic feel.', image: photo('photo-1527061011665-3652c757a4d4') },
  { id: 7, name: 'Lavender Whisper', price: 56, category: 'Flowers', description: 'Subtle lavender shades and graceful stems for a calm, thoughtful gesture.', image: photo('photo-1508610048659-a06b669e3321') },
  { id: 8, name: 'Sweet Love', price: 35, category: 'Flowers', description: 'A sweet petite bouquet made to say what words sometimes cannot.', image: photo('photo-1518882605630-8eb6a6a7a7f5') },
  { id: 9, name: 'Pink Charm', price: 32, category: 'Flowers', description: 'Pretty pink seasonal blooms in a charming hand-tied arrangement.', image: photo('photo-1526047932273-341f2a7631f9') },
  { id: 10, name: 'Pure Love', price: 27, category: 'Flowers', description: 'A simple, elegant selection of fresh white flowers with a delicate finish.', image: photo('photo-1508610048659-a06b669e3321') },
  { id: 11, name: 'Sunshine', price: 30, category: 'Flowers', description: 'Bright and cheerful blooms that bring a little sunshine to their day.', image: photo('photo-1494629295-e6e3f7f7e6b5') },
  { id: 12, name: 'Elegance', price: 34, category: 'Vases', description: 'A refined floral accent, beautifully styled for a modern home.', image: photo('photo-1578500494198-246f612d3b3d') }
]