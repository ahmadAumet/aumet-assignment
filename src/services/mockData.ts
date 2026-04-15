import { Order, OrderItem, OrderStatus, OrderType } from "@/types/order";

const PHARMACY_NAMES = [
  "Al Dawaa Pharmacy",
  "Nahdi Medical",
  "United Pharmacy",
  "Sama Pharmacy",
  "Al Hayat Pharmacy",
  "City Pharmacy",
  "Green Cross",
  "MedCare Pharmacy",
  "Cure Pharmacy",
  "Shifaa Pharmacy",
  "Nova Pharmacy",
  "Prime Care",
  "Pharma Plus",
  "Health Hub",
  "Wellness Pharmacy",
  "Royal Pharmacy",
  "Blue Crescent",
  "Oasis Medical",
  "Sunrise Pharmacy",
  "Medico Plus",
];

const DRUG_NAMES = [
  "Paracetamol 500mg",
  "Amoxicillin 250mg",
  "Omeprazole 20mg",
  "Metformin 500mg",
  "Atorvastatin 10mg",
  "Amlodipine 5mg",
  "Lisinopril 10mg",
  "Losartan 50mg",
  "Sertraline 50mg",
  "Ciprofloxacin 500mg",
  "Azithromycin 250mg",
  "Doxycycline 100mg",
  "Ibuprofen 400mg",
  "Aspirin 100mg",
  "Cetirizine 10mg",
  "Loratadine 10mg",
  "Pantoprazole 40mg",
  "Esomeprazole 20mg",
  "Furosemide 40mg",
  "Salbutamol Inhaler",
];

const STATUSES: OrderStatus[] = [
  "Pending",
  "Processing",
  "Shipped",
  "Completed",
  "Cancelled",
];
const TYPES: OrderType[] = ["Marketplace", "P2P"];

function randomBetween(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randomFrom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateOrderItems(): OrderItem[] {
  const count = randomBetween(1, 5);
  return Array.from({ length: count }, (_, i) => ({
    id: `item-${i}`,
    name: randomFrom(DRUG_NAMES),
    quantity: randomBetween(1, 20),
    unitPrice: parseFloat((randomBetween(5, 200) + Math.random()).toFixed(2)),
  }));
}

function generateDate(daysBack: number): string {
  const date = new Date();
  date.setDate(date.getDate() - randomBetween(0, daysBack));
  date.setHours(randomBetween(0, 23), randomBetween(0, 59));
  return date.toISOString();
}

export function generateOrders(count: number = 1000): Order[] {
  return Array.from({ length: count }, (_, index) => {
    const items = generateOrderItems();
    const amount = parseFloat(
      items
        .reduce((sum, item) => sum + item.quantity * item.unitPrice, 0)
        .toFixed(2)
    );

    return {
      id: `ORD-${String(index + 1).padStart(5, "0")}`,
      pharmacyName: randomFrom(PHARMACY_NAMES),
      type: randomFrom(TYPES),
      status: randomFrom(STATUSES),
      amount,
      date: generateDate(90),
      items,
    };
  });
}
