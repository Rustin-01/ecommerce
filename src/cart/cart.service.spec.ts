import { CartService } from './cart.service';
import { CartItem } from './products.interface';

describe('CartService', () => {
  let cartService: CartService;
  const products: CartItem[] = [
    { id: 1, name: 'IPhone 17', price: 17000 },
    { id: 2, name: 'IPhone 16', price: 16000 },
    { id: 3, name: 'IPhone 15', price: 15000 },
  ];

  beforeEach(() => {
    cartService = new CartService();
  });

  describe('addItem()', () => {
    it('add item to basket', () => {
      cartService.addItem(products[0]);
      expect(cartService.getItems().length).toBe(1);
    });

    it('sum quantity on add 2 duplicate item in basket', () => {
      cartService.addItem(products[0]);
      cartService.addItem(products[0]);

      const items = cartService.getItems()[0];

      expect(cartService.getItems().length).toBe(1);
      expect(items.quantity).toBe(2);
    });

    it('check input type', () => {
      expect(() => {
        cartService.addItem({} as any);
      }).toThrow('Invalid item');
    });
  });

  describe('removeItem()', () => {
    it('remove item from basket', () => {
      cartService.addItem(products[0]);
      cartService.addItem(products[2]);
      cartService.addItem(products[2]);

      cartService.removeItem(1);
      const items = cartService.getItems();

      expect(items.length).toBe(1);
      expect(items[0].quantity).toBe(2);
      expect(items[0].id).toBe(3);
    });
  });

  describe('getTotal()', () => {
    it('calculate total price of items in basket', () => {
      products[0].quantity = 1;
      products[2].quantity = 1;
      cartService.addItem(products[0]);
      cartService.addItem(products[2]);
      cartService.addItem(products[0]);

      expect(cartService.getTotal()).toBe(49000);
    });

    it('check empty basket', () => {
      // cartService.clear();
      expect(cartService.getTotal()).toBe(0);
    });
  });
});
