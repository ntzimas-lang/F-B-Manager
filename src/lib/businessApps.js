// Οι εφαρμογές του My Business. Για να προστεθεί σύνδεσμος, βάλε url: 'https://…'
// internal: true → ανοίγει μέσα στο F&B Manager
export const BUSINESS_APPS = [
  { id: 'fb', icon: 'UtensilsCrossed', title: 'F&B Manager', desc: 'Απόθεμα, παραλαβές, συνταγές, κόστος, βάρδιες', to: '/dashboard' },
  { id: 'tameio', icon: 'CalendarDays', title: 'Events', desc: 'Εκδηλώσεις: κλείσιμο ταμείου, μάρκες, εργαζόμενοι', to: '/events' },
  { id: 'chrimatorroi', icon: 'Banknote', title: 'Ημερήσια Χρηματορροή', desc: 'Τζίρος, κάρτες, μετρητά, παραστατικά και σερβιτόροι ανά ημέρα', to: '/chrimatorroi' },
  { id: 'pnl', icon: 'Calculator', title: 'Εστιατόριο PNL', desc: 'P&L εστιατορίου με λειτουργικούς δείκτες', to: '/pnl' },
]
