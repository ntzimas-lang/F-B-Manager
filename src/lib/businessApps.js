// Οι εφαρμογές του My Business. Για να προστεθεί σύνδεσμος, βάλε url: 'https://…'
// internal: true → ανοίγει μέσα στο F&B Manager
export const BUSINESS_APPS = [
  { id: 'fb', icon: 'UtensilsCrossed', title: 'F&B Manager', desc: 'Απόθεμα, παραλαβές, συνταγές, κόστος, βάρδιες', to: '/dashboard' },
  { id: 'events-fysiki', icon: 'CalendarDays', title: 'Events Φυσική μάρκα', desc: 'Εκδηλώσεις: κλείσιμο ταμείου, μάρκες, εργαζόμενοι', to: '/events/fysiki' },
  { id: 'events-psifiaki', icon: 'CalendarDays', title: 'Events Ψηφιακή μάρκα', desc: 'Ψηφιακές μάρκες: εγγραφή, ταμείο, μπαρ, πελάτες', to: '/events/psifiaki' },
  { id: 'barman', icon: 'Wine', title: 'Gagarin', desc: '5 πόστα μπαρ: πωλήσεις ανά πόστο και ανά ποσό, με ιστορικό ανά βραδιά', to: '/barman' },
  { id: 'paradosi', icon: 'Wallet', title: 'MTG', desc: 'Χαρτονομίσματα, κέρματα, μασουράκια, κάρτες και μετρητά χωρίς πάγιο', to: '/tameio' },
  { id: 'chrimatorroi', icon: 'Banknote', title: 'Ημερήσια Χρηματορροή', desc: 'Τζίρος, κάρτες, μετρητά, παραστατικά και σερβιτόροι ανά ημέρα', url: 'https://meek-chebakia-df0b5f.netlify.app', external: true },
  { id: 'access', icon: 'Users', title: 'Χρήστες & Πρόσβαση', desc: 'Ποιος χρήστης έχει πρόσβαση σε ποια εφαρμογή και τι βλέπει', to: '/access' },
  { id: 'pnl', icon: 'Calculator', title: 'Εστιατόριο PNL', desc: 'P&L εστιατορίου με λειτουργικούς δείκτες', to: '/pnl' },
]
