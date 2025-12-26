
import React, { useState, useCallback, useMemo } from 'react';
import { 
  FolderOpen, 
  Copy, 
  Check, 
  X, 
  FileCode, 
  Trash2, 
  Info,
  ChevronRight,
  ChevronDown,
  Settings,
  Eye,
  EyeOff
} from 'lucide-react';
import { FileItem, ProcessingStats } from './types';

// Extensions we typically want to include in a code dump
const INCLUDED_EXTENSIONS = [
  '.ts', '.tsx', '.js', '.jsx', '.html', '.css', '.json', 
  '.py', '.java', '.c', '.cpp', '.cs', '.go', '.rs', '.php', 
  '.rb', '.sql', '.yaml', '.yml', '.md', '.txt', '.env', '.sh'
];

// Folders to ignore by default
const IGNORED_FOLDERS = [
  'node_modules', '.git', '.next', 'dist', 'build', 'out', 
  '.cache', 'coverage', 'public', '.vscode', 'vendor'
];

export default function App() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showConfig, setShowConfig] = useState(false);

  const handleFolderSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = event.target.files;
    if (!fileList) return;

    setIsProcessing(true);
    const newFiles: FileItem[] = [];

    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const path = (file as any).webkitRelativePath || file.name;
      
      // Skip binary/ignored files
      const isIgnoredFolder = IGNORED_FOLDERS.some(folder => path.includes(`/${folder}/`) || path.startsWith(`${folder}/`));
      const extension = path.substring(path.lastIndexOf('.')).toLowerCase();
      const isCodeFile = INCLUDED_EXTENSIONS.includes(extension);

      if (isIgnoredFolder || !isCodeFile) continue;

      try {
        const content = await file.text();
        newFiles.push({
          name: file.name,
          path: path,
          content: content,
          size: file.size,
          type: file.type || extension,
          included: true
        });
      } catch (err) {
        console.error(`Could not read file ${path}`, err);
      }
    }

    setFiles(prev => [...prev, ...newFiles]);
    setIsProcessing(false);
    // Reset the input
    event.target.value = '';
  };

  const toggleFileInclusion = (path: string) => {
    setFiles(prev => prev.map(f => f.path === path ? { ...f, included: !f.included } : f));
  };

  const removeFile = (path: string) => {
    setFiles(prev => prev.filter(f => f.path !== path));
  };

  const clearAll = () => {
    setFiles([]);
  };

  const filteredFiles = useMemo(() => {
    return files.filter(f => f.path.toLowerCase().includes(searchTerm.toLowerCase()));
  }, [files, searchTerm]);

  const aggregateCode = useMemo(() => {
    const included = files.filter(f => f.included);
    if (included.length === 0) return '';

    let output = "Project Context Dump\n";
    output += "===================\n\n";
    output += `Generated on: ${new Date().toLocaleString()}\n`;
    output += `Total Files: ${included.length}\n\n`;
    output += "PROJECT FILE STRUCTURE:\n";
    
    included.forEach(f => {
      output += `- ${f.path}\n`;
    });

    output += "\n---\n\n";

    included.forEach(f => {
      output += `\nFILE: ${f.path}\n`;
      output += "```" + (f.path.split('.').pop() || "") + "\n";
      output += f.content;
      if (!f.content.endsWith('\n')) output += '\n';
      output += "```\n";
      output += "--------------------------------------------------------------------------------\n";
    });

    return output;
  }, [files]);

  const handleCopy = () => {
    navigator.clipboard.writeText(aggregateCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-8">
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-2">
            <FileCode className="text-indigo-600" size={32} />
            Code Bundler Pro
          </h1>
          <p className="text-gray-500 mt-1">
            Zabalte své soubory do jednoho textu pro Google AI Studio.
          </p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => setShowConfig(!showConfig)}
            className="p-2 bg-white border rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Settings size={20} className="text-gray-600" />
          </button>
          <label className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold cursor-pointer hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all transform hover:scale-105 active:scale-95">
            <FolderOpen size={20} />
            Vybrat složku
            <input 
              type="file" 
              className="hidden" 
              // @ts-ignore - webkitdirectory is non-standard but widely supported
              webkitdirectory="" 
              directory="" 
              multiple 
              onChange={handleFolderSelect}
            />
          </label>
        </div>
      </header>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: File List */}
        <div className="lg:col-span-1 flex flex-col gap-4">
          <div className="bg-white border rounded-2xl shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="p-4 border-b flex items-center justify-between bg-gray-50/50">
              <h2 className="font-bold flex items-center gap-2">
                Soubory <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">{files.length}</span>
              </h2>
              {files.length > 0 && (
                <button 
                  onClick={clearAll}
                  className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1 font-medium"
                >
                  <Trash2 size={14} /> Smazat vše
                </button>
              )}
            </div>

            <div className="p-3">
              <input 
                type="text" 
                placeholder="Hledat soubor..."
                className="w-full px-3 py-2 border rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              {files.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-gray-400">
                  <FolderOpen size={48} className="mb-4 opacity-20" />
                  <p className="text-sm font-medium">Zatím nebyly nahrány žádné soubory.</p>
                  <p className="text-xs mt-1">Vyberte složku s kódem vaší aplikace.</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {filteredFiles.map((file) => (
                    <div 
                      key={file.path} 
                      className={`group flex items-center justify-between p-2 rounded-lg text-sm transition-colors ${file.included ? 'bg-indigo-50/50 hover:bg-indigo-50' : 'bg-gray-50 opacity-60 hover:opacity-100'}`}
                    >
                      <div className="flex items-center gap-2 overflow-hidden">
                        <button 
                          onClick={() => toggleFileInclusion(file.path)}
                          className={`flex-shrink-0 transition-colors ${file.included ? 'text-indigo-600' : 'text-gray-400'}`}
                        >
                          {file.included ? <Check size={16} /> : <X size={16} />}
                        </button>
                        <span className="truncate mono text-xs font-medium" title={file.path}>
                          {file.path}
                        </span>
                      </div>
                      <button 
                        onClick={() => removeFile(file.path)}
                        className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 p-1"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column: Preview / Aggregated Code */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="bg-white border rounded-2xl shadow-sm overflow-hidden flex flex-col h-[600px]">
            <div className="p-4 border-b flex items-center justify-between bg-gray-50/50 sticky top-0 z-10">
              <div className="flex items-center gap-4">
                <h2 className="font-bold flex items-center gap-2">
                  Výstupní text
                </h2>
                {aggregateCode && (
                  <span className="text-xs text-gray-500 font-medium">
                    {Math.round(aggregateCode.length / 4).toLocaleString()} odhadovaných tokenů
                  </span>
                )}
              </div>
              <button 
                onClick={handleCopy}
                disabled={!aggregateCode}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-bold text-sm transition-all ${
                  copied 
                  ? 'bg-green-500 text-white' 
                  : 'bg-indigo-600 text-white hover:bg-indigo-700 disabled:bg-gray-300 disabled:cursor-not-allowed'
                }`}
              >
                {copied ? <Check size={16} /> : <Copy size={16} />}
                {copied ? 'Zkopírováno!' : 'Kopírovat pro AI Studio'}
              </button>
            </div>

            <div className="flex-1 bg-gray-900 p-6 overflow-auto">
              {!aggregateCode ? (
                <div className="h-full flex flex-col items-center justify-center text-center text-gray-600 space-y-4">
                  <div className="p-4 bg-gray-800 rounded-full">
                    <Info size={32} />
                  </div>
                  <div className="max-w-xs">
                    <p className="text-lg font-semibold text-gray-400">Náhled je prázdný</p>
                    <p className="text-sm">Nahrajte složku a vyberte soubory, které chcete zahrnout do kontextu.</p>
                  </div>
                </div>
              ) : (
                <pre className="mono text-indigo-300 text-xs leading-relaxed whitespace-pre-wrap">
                  {aggregateCode}
                </pre>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Instructional Section */}
      <section className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
          <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold mb-4 shadow-md shadow-indigo-200">1</div>
          <h3 className="font-bold text-lg mb-2">Vyberte projekt</h3>
          <p className="text-sm text-gray-600">Klikněte na tlačítko "Vybrat složku" a vyberte kořenový adresář vaší aplikace.</p>
        </div>
        <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
          <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold mb-4 shadow-md shadow-indigo-200">2</div>
          <h3 className="font-bold text-lg mb-2">Upravte seznam</h3>
          <p className="text-sm text-gray-600">Můžete odebrat soubory, které AI nepotřebuje (obrázky, archivy) kliknutím na křížek.</p>
        </div>
        <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100">
          <div className="w-10 h-10 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold mb-4 shadow-md shadow-indigo-200">3</div>
          <h3 className="font-bold text-lg mb-2">Vložte do AI Studio</h3>
          <p className="text-sm text-gray-600">Zkopírujte výsledný text a vložte jej do chatu v Google AI Studio jako úplný kontext.</p>
        </div>
      </section>

      {/* Config Modal/Panel (Simplified overlay) */}
      {showConfig && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Settings size={20} className="text-indigo-600" />
                Nastavení filtru
              </h3>
              <button onClick={() => setShowConfig(false)} className="text-gray-400 hover:text-gray-600">
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Podporované přípony</label>
                <div className="flex flex-wrap gap-1.5">
                  {INCLUDED_EXTENSIONS.map(ext => (
                    <span key={ext} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs mono">{ext}</span>
                  ))}
                </div>
                <p className="mt-2 text-xs text-gray-500">Binární soubory a média jsou automaticky vynechány pro úsporu tokenů.</p>
              </div>

              <div>
                <label className="block text-sm font-bold text-gray-700 mb-2">Ignorované složky</label>
                <div className="flex flex-wrap gap-1.5">
                  {IGNORED_FOLDERS.map(folder => (
                    <span key={folder} className="px-2 py-1 bg-red-50 text-red-600 rounded text-xs mono">{folder}</span>
                  ))}
                </div>
              </div>
            </div>

            <button 
              onClick={() => setShowConfig(false)}
              className="w-full mt-8 bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-black transition-colors"
            >
              Rozumím
            </button>
          </div>
        </div>
      )}

      {/* Sticky footer info if needed */}
      <footer className="mt-16 text-center text-gray-400 text-xs border-t pt-8 pb-8">
        &copy; {new Date().getFullYear()} Code Bundler Pro &bull; Vytvořeno pro efektivní práci s Gemini 3 &bull; Bezpečné (zpracování probíhá lokálně v prohlížeči)
      </footer>
    </div>
  );
}
