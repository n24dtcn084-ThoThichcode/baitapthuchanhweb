import React, { useState, useMemo } from 'react';
import {
    Plus,
    Search,
    Trash2,
    Edit,
    Save,
    X,
    ArrowUpDown,
    ArrowUp,
    ArrowDown,
    GraduationCap
} from 'lucide-react';

// --- Types ---
interface Student {
    id: number;
    name: string;
    age: number;
    email: string;
    score: number;
}

// Dữ liệu mẫu ban đầu
const INITIAL_DATA: Student[] = [
    { id: 1, name: "Nguyễn Văn A", age: 20, email: "vana@example.com", score: 8.5 },
    { id: 2, name: "Trần Thị B", age: 21, email: "thib@example.com", score: 9.2 },
    { id: 3, name: "Lê Văn C", age: 20, email: "vanc@example.com", score: 6.5 },
    { id: 4, name: "Phạm Thị D", age: 22, email: "thid@example.com", score: 7.8 },
    { id: 5, name: "Hoàng Văn E", age: 19, email: "vane@example.com", score: 5.0 },
];

export default function Studentpage() {
    // --- State ---
    const [students, setStudents] = useState<Student[]>(INITIAL_DATA);

    // State cho Form (Thêm/Sửa)
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [currentId, setCurrentId] = useState<number | null>(null);
    const [formData, setFormData] = useState<Omit<Student, 'id'>>({
        name: '',
        age: 18,
        email: '',
        score: 0
    });

    // State cho Filter & Sort
    const [searchTerm, setSearchTerm] = useState<string>('');
    const [sortConfig, setSortConfig] = useState<{ key: keyof Student; direction: 'asc' | 'desc' } | null>(null);

    // --- Handlers: Form ---
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'age' || name === 'score' ? Number(value) : value
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        // Validate cơ bản
        if (!formData.name || !formData.email) {
            alert("Vui lòng điền tên và email!");
            return;
        }

        if (isEditing && currentId !== null) {
            // Logic Sửa
            setStudents(prev => prev.map(s => s.id === currentId ? { ...formData, id: currentId } : s));
            alert("Cập nhật thành công!");
        } else {
            // Logic Thêm
            const newStudent: Student = {
                ...formData,
                // eslint-disable-next-line react-hooks/purity
                id: Date.now(), // Tạo ID giả lập
            };
            setStudents(prev => [...prev, newStudent]);
            alert("Thêm sinh viên thành công!");
        }

        resetForm();
    };

    const handleEditClick = (student: Student) => {
        setIsEditing(true);
        setCurrentId(student.id);
        setFormData({
            name: student.name,
            age: student.age,
            email: student.email,
            score: student.score
        });
    };

    const handleDeleteClick = (id: number) => {
        if (window.confirm("Bạn có chắc chắn muốn xóa sinh viên này không?")) {
            setStudents(prev => prev.filter(s => s.id !== id));
        }
    };

    const resetForm = () => {
        setIsEditing(false);
        setCurrentId(null);
        setFormData({ name: '', age: 18, email: '', score: 0 });
    };

    // --- Handlers: Sort ---
    const handleSort = (key: keyof Student) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    // --- Logic Filter & Sort (useMemo để tối ưu hiệu năng) ---
    const processedStudents = useMemo(() => {
        let result = [...students];

        // 1. Lọc theo tên
        if (searchTerm) {
            const lowerTerm = searchTerm.toLowerCase();
            result = result.filter(s => s.name.toLowerCase().includes(lowerTerm));
        }

        // 2. Sắp xếp
        if (sortConfig) {
            result.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }

        return result;
    }, [students, searchTerm, sortConfig]);

    // --- Render Helpers ---
    const getSortIcon = (columnKey: keyof Student) => {
        if (sortConfig?.key !== columnKey) return <ArrowUpDown size={14} className="text-gray-400" />;
        return sortConfig.direction === 'asc'
            ? <ArrowUp size={14} className="text-blue-600" />
            : <ArrowDown size={14} className="text-blue-600" />;
    };

    const getScoreColor = (score: number) => {
        if (score >= 8.0) return 'text-green-600 font-bold';
        if (score >= 5.0) return 'text-yellow-600 font-medium';
        return 'text-red-600 font-medium';
    };

    return (
        <div className="min-h-screen bg-gray-50 p-4 md:p-8 font-sans">
            <div className="max-w-6xl mx-auto space-y-6">

                {/* Header */}
                <header className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col md:flex-row justify-between items-center gap-4">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-100 p-3 rounded-lg">
                            <GraduationCap className="text-blue-600 w-8 h-8" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold text-gray-800">Quản Lý Sinh Viên</h1>
                            <p className="text-gray-500 text-sm">React + TypeScript Demo</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-lg w-full md:w-auto">
                        <Search className="text-gray-400 w-5 h-5" />
                        <input
                            type="text"
                            placeholder="Tìm kiếm theo tên..."
                            className="bg-transparent border-none focus:outline-none text-sm w-full md:w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </header>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                    {/* Cột Trái: Form Nhập Liệu */}
                    <div className="lg:col-span-1">
                        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 sticky top-6">
                            <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                                {isEditing ? <Edit size={18} className="text-orange-500" /> : <Plus size={18} className="text-green-500" />}
                                {isEditing ? 'Cập Nhật Thông Tin' : 'Thêm Sinh Viên Mới'}
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Họ và Tên</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                                        placeholder="VD: Nguyễn Văn A"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Tuổi</label>
                                        <input
                                            type="number"
                                            name="age"
                                            value={formData.age}
                                            onChange={handleInputChange}
                                            required
                                            min={1}
                                            max={100}
                                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Điểm TB</label>
                                        <input
                                            type="number"
                                            name="score"
                                            value={formData.score}
                                            onChange={handleInputChange}
                                            required
                                            min={0}
                                            max={10}
                                            step={0.1}
                                            className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                        className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition"
                                        placeholder="VD: email@example.com"
                                    />
                                </div>

                                <div className="flex gap-2 pt-2">
                                    <button
                                        type="submit"
                                        className={`flex-1 flex items-center justify-center gap-2 py-2 px-4 rounded-lg text-white font-medium transition shadow-sm ${isEditing ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'
                                            }`}
                                    >
                                        <Save size={18} />
                                        {isEditing ? 'Lưu Thay Đổi' : 'Thêm Mới'}
                                    </button>

                                    {isEditing && (
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            className="flex items-center justify-center gap-2 py-2 px-4 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 font-medium transition"
                                        >
                                            <X size={18} />
                                            Hủy
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Cột Phải: Danh Sách Sinh Viên */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                            <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
                                <h2 className="font-bold text-gray-800">Danh Sách ({processedStudents.length})</h2>
                                {/* Mobile Sort shortcut */}
                                <button
                                    onClick={() => handleSort('score')}
                                    className="md:hidden text-xs flex items-center gap-1 bg-white border px-2 py-1 rounded shadow-sm"
                                >
                                    Sắp xếp điểm {getSortIcon('score')}
                                </button>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-gray-50 text-gray-600 text-sm uppercase tracking-wider">
                                            <th className="p-4 font-semibold border-b">ID</th>
                                            <th className="p-4 font-semibold border-b cursor-pointer hover:bg-gray-100 transition group" onClick={() => handleSort('name')}>
                                                <div className="flex items-center gap-2">Họ Tên {getSortIcon('name')}</div>
                                            </th>
                                            <th className="p-4 font-semibold border-b">Tuổi</th>
                                            <th className="p-4 font-semibold border-b cursor-pointer hover:bg-gray-100 transition group" onClick={() => handleSort('score')}>
                                                <div className="flex items-center gap-2">Điểm {getSortIcon('score')}</div>
                                            </th>
                                            <th className="p-4 font-semibold border-b text-center">Thao Tác</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {processedStudents.length > 0 ? (
                                            processedStudents.map((student) => (
                                                <tr key={student.id} className="hover:bg-blue-50/50 transition duration-150">
                                                    <td className="p-4 text-gray-500 text-sm">#{student.id}</td>
                                                    <td className="p-4">
                                                        <div className="font-medium text-gray-800">{student.name}</div>
                                                        <div className="text-xs text-gray-400">{student.email}</div>
                                                    </td>
                                                    <td className="p-4 text-gray-600">{student.age}</td>
                                                    <td className="p-4">
                                                        <span className={`px-2 py-1 rounded text-xs border ${getScoreColor(student.score)} border-current bg-opacity-10`}>
                                                            {student.score}
                                                        </span>
                                                    </td>
                                                    <td className="p-4 text-center">
                                                        <div className="flex items-center justify-center gap-2">
                                                            <button
                                                                onClick={() => handleEditClick(student)}
                                                                className="p-2 text-blue-600 hover:bg-blue-100 rounded-full transition"
                                                                title="Sửa"
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                onClick={() => handleDeleteClick(student.id)}
                                                                className="p-2 text-red-500 hover:bg-red-100 rounded-full transition"
                                                                title="Xóa"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan={5} className="p-8 text-center text-gray-400">
                                                    <div className="flex flex-col items-center gap-2">
                                                        <Search size={32} className="opacity-20" />
                                                        <p>Không tìm thấy sinh viên nào.</p>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>

                            <div className="p-4 border-t border-gray-100 bg-gray-50 text-xs text-gray-500 text-center">
                                Hiển thị {processedStudents.length} trên tổng số {students.length} bản ghi
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}