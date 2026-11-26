
const STORAGE_KEY = 'foodvision_scan_history_v1';

export function getStoredHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load scan history:', e);
    return [];
  }
}

export function saveScanToHistory(scan) {
  try {
    const history = getStoredHistory();
    // Prepend new scan, remove duplicate if same ID
    const filtered = history.filter((item) => item.id !== scan.id);
    const updated = [scan, ...filtered];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to save scan to history:', e);
    return [];
  }
}

export function deleteScanFromHistory(id) {
  try {
    const history = getStoredHistory();
    const updated = history.filter((item) => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to delete scan:', e);
    return [];
  }
}

export function clearAllHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    console.error('Failed to clear history:', e);
  }
}

export function exportHistoryCSV(history) {
  if (history.length === 0) return;
  const headers = [
    'Date',
    'Food Name',
    'Category',
    'Freshness Status',
    'Confidence %',
    'Calories',
    'Protein (g)',
    'Carbs (g)',
    'Fat (g)',
    'Glycemic Index',
  ];

  const rows = history.map((h) => [
    new Date(h.timestamp).toLocaleString(),
    `"${h.foodName.replace(/"/g, '""')}"`,
    `"${h.category.replace(/"/g, '""')}"`,
    h.freshness.status,
    `${h.freshness.confidence}%`,
    h.nutritionPerServing.calories,
    h.nutritionPerServing.proteinGrams,
    h.nutritionPerServing.carbsGrams,
    h.nutritionPerServing.fatGrams,
    h.glycemicIndex,
  ]);

  const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `foodvision_history_${Date.now()}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
