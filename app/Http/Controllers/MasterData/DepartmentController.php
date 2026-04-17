<?php

namespace App\Http\Controllers\MasterData;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DepartmentController extends Controller
{
    public function index(Request $request)
    {
        $departments = Department::withCount('employees')
            ->when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%$s%")
                  ->orWhere('code', 'like', "%$s%")
            )
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('MasterData/Departments/Index', [
            'departments' => $departments,
            'filters'     => $request->only('search'),
        ]);
    }

    public function create()
    {
        return Inertia::render('MasterData/Departments/Form', [
            'department' => null,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'        => 'required|string|max:100',
            'code'        => 'required|string|max:10|unique:departments,code',
            'description' => 'nullable|string',
            'is_active'   => 'boolean',
        ]);

        Department::create($request->all());

        return redirect()->route('master.departments.index')
            ->with('success', 'Departemen berhasil ditambahkan.');
    }

    public function edit(Department $department)
    {
        return Inertia::render('MasterData/Departments/Form', [
            'department' => $department,
        ]);
    }

    public function update(Request $request, Department $department)
    {
        $request->validate([
            'name'        => 'required|string|max:100',
            'code'        => 'required|string|max:10|unique:departments,code,' . $department->id,
            'description' => 'nullable|string',
            'is_active'   => 'boolean',
        ]);

        $department->update($request->all());

        return redirect()->route('master.departments.index')
            ->with('success', 'Departemen berhasil diperbarui.');
    }

    public function destroy(Department $department)
    {
        if ($department->employees()->count() > 0) {
            return back()->with('error', 'Departemen tidak bisa dihapus karena masih memiliki karyawan.');
        }

        $department->delete();

        return back()->with('success', 'Departemen berhasil dihapus.');
    }
}