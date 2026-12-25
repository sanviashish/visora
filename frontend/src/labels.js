export const sectors = {
  Furniture: ['Catalogue', 'Product', 'products'],
  Restaurants: ['Menu', 'Dish', 'dishes'],
  Hotels: ['Rooms', 'Room', 'rooms'],
  Automobiles: ['Showroom', 'Vehicle', 'vehicles'],
}
export function labels(industry) {
  return sectors[industry] || ['Catalogue', 'Item', 'items']
}
export const storePath = (slug) => '/store/' + encodeURIComponent(slug)
