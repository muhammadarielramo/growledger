import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import DashboardOverview from './components/DashboardOverview';
import LedgerTable from './components/LedgerTable';
import InventoryManager from './components/InventoryManager';
import CurrencyConverterModal from './components/CurrencyConverterModal';
import AddTransactionModal from './components/AddTransactionModal';
import WorldManagerModal from './components/WorldManagerModal';

import {
  getStoredTransactions,
  saveTransactions,
  getStoredInventory,
  saveInventory,
  getStoredWorlds,
  saveWorlds,
  getStoredSettings,
  saveSettings,
  getStoredActiveWorld,
  saveActiveWorld
} from './utils/storage';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [transactions, setTransactions] = useState(getStoredTransactions);
  const [inventory, setInventory] = useState(getStoredInventory);
  const [worlds, setWorlds] = useState(getStoredWorlds);
  const [settings, setSettings] = useState(getStoredSettings);
  const [activeWorld, setActiveWorld] = useState(getStoredActiveWorld);

  // Modals state
  const [isConverterOpen, setIsConverterOpen] = useState(false);
  const [isAddTxOpen, setIsAddTxOpen] = useState(false);
  const [isWorldManagerOpen, setIsWorldManagerOpen] = useState(false);
  const [editingTx, setEditingTx] = useState(null);

  // Auto-sync to localStorage
  useEffect(() => {
    saveTransactions(transactions);
  }, [transactions]);

  useEffect(() => {
    saveInventory(inventory);
  }, [inventory]);

  useEffect(() => {
    saveWorlds(worlds);
  }, [worlds]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveActiveWorld(activeWorld);
  }, [activeWorld]);

  // World Handlers
  const handleAddWorld = (newWorld) => {
    setWorlds(prev => [...prev, newWorld]);
    setActiveWorld(newWorld.name);
  };

  const handleEditWorld = (updatedWorld, oldName) => {
    setWorlds(prev => prev.map(w => w.id === updatedWorld.id ? updatedWorld : w));
    if (oldName && oldName !== updatedWorld.name) {
      setTransactions(prev => prev.map(t => t.world === oldName ? { ...t, world: updatedWorld.name } : t));
      setInventory(prev => prev.map(i => i.world === oldName ? { ...i, world: updatedWorld.name } : i));
      if (activeWorld === oldName) {
        setActiveWorld(updatedWorld.name);
      }
    }
  };

  const handleDeleteWorld = (worldId, worldName) => {
    const remaining = worlds.filter(w => w.id !== worldId);
    const safeRemaining = remaining.length > 0 ? remaining : [{ id: 'w-kgggm', name: 'KGGGM', type: 'Vending World Store', owner: 'Self', lockType: 'World Lock' }];
    setWorlds(safeRemaining);
    setTransactions(prev => prev.filter(t => t.world !== worldName));
    setInventory(prev => prev.filter(i => i.world !== worldName));
    if (activeWorld === worldName) {
      setActiveWorld(safeRemaining[0]?.name || 'ALL');
    }
  };

  // Scoped transactions based on activeWorld
  const scopedTransactions = activeWorld === 'ALL'
    ? transactions
    : transactions.filter(t => (t.world || 'KGGGM') === activeWorld);

  // Transaction handlers
  const handleAddOrUpdateTx = (txData) => {
    if (editingTx) {
      setTransactions(prev => prev.map(t => t.id === txData.id ? txData : t));
      setEditingTx(null);
    } else {
      setTransactions(prev => [txData, ...prev]);
    }
  };

  const handleDeleteTx = (id) => {
    setTransactions(prev => prev.filter(t => t.id !== id));
  };

  const handleEditTx = (tx) => {
    setEditingTx(tx);
    setIsAddTxOpen(true);
  };

  // Export Data JSON
  const handleExportData = () => {
    const backupData = {
      version: '1.1',
      timestamp: new Date().toISOString(),
      activeWorld,
      worlds,
      transactions,
      inventory,
      settings
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `growledger_backup_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // Import Data JSON
  const handleImportData = (event) => {
    const fileReader = new FileReader();
    if (event.target.files && event.target.files[0]) {
      fileReader.readAsText(event.target.files[0], "UTF-8");
      fileReader.onload = (e) => {
        try {
          const parsed = JSON.parse(e.target.result);
          if (parsed.worlds) setWorlds(parsed.worlds);
          if (parsed.activeWorld) setActiveWorld(parsed.activeWorld);
          if (parsed.transactions) setTransactions(parsed.transactions);
          if (parsed.inventory) setInventory(parsed.inventory);
          if (parsed.settings) setSettings(parsed.settings);
          alert('Data GrowLedger Multi-World berhasil dimuat kembali!');
        } catch (err) {
          alert('Gagal mengimpor file: Format JSON tidak valid.');
        }
      };
    }
  };

  return (
    <div className="app-container">
      {/* Top Bar Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        worlds={worlds}
        activeWorld={activeWorld}
        onSelectWorld={setActiveWorld}
        onOpenWorldManager={() => setIsWorldManagerOpen(true)}
        onOpenConverter={() => setIsConverterOpen(true)}
        onOpenAddTx={() => {
          setEditingTx(null);
          setIsAddTxOpen(true);
        }}
        onExportData={handleExportData}
        onImportData={handleImportData}
      />

      {/* Main View Content */}
      <main>
        {activeTab === 'dashboard' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* KPI Cards Overview */}
            <DashboardOverview
              transactions={scopedTransactions}
              activeWorld={activeWorld}
            />

            {/* Recent Transactions Preview */}
            <LedgerTable
              transactions={scopedTransactions.slice(0, 5)}
              onDeleteTransaction={handleDeleteTx}
              onEditTransaction={handleEditTx}
            />
          </div>
        )}

        {activeTab === 'ledger' && (
          <LedgerTable
            transactions={scopedTransactions}
            onDeleteTransaction={handleDeleteTx}
            onEditTransaction={handleEditTx}
          />
        )}

        {activeTab === 'inventory' && (
          <InventoryManager
            inventory={inventory}
            worlds={worlds}
            activeWorld={activeWorld}
            onSelectWorld={setActiveWorld}
            onOpenWorldManager={() => setIsWorldManagerOpen(true)}
            onSaveInventory={setInventory}
            onSaveWorld={setWorlds}
            onAddTransaction={handleAddOrUpdateTx}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="app-footer">
        <p>GrowLedger &copy; 2026 - Growtopia Store & Profit Tracker</p>
      </footer>

      {/* Modals */}
      <CurrencyConverterModal
        isOpen={isConverterOpen}
        onClose={() => setIsConverterOpen(false)}
      />

      <WorldManagerModal
        isOpen={isWorldManagerOpen}
        onClose={() => setIsWorldManagerOpen(false)}
        worlds={worlds}
        activeWorld={activeWorld}
        onSelectWorld={(wName) => {
          setActiveWorld(wName);
          setIsWorldManagerOpen(false);
        }}
        onAddWorld={handleAddWorld}
        onEditWorld={handleEditWorld}
        onDeleteWorld={handleDeleteWorld}
      />

      <AddTransactionModal
        isOpen={isAddTxOpen}
        onClose={() => {
          setIsAddTxOpen(false);
          setEditingTx(null);
        }}
        onSave={handleAddOrUpdateTx}
        worlds={worlds}
        activeWorld={activeWorld}
        editTx={editingTx}
      />
    </div>
  );
}

