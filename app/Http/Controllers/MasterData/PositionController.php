<?php

namespace App\Http\Controllers\MasterData;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Models\Position;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PositionController extends Controller
{
    public function index(Request $request)
    {
        $positions = Position::with('department')
            ->withCount('employees')
            ->when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%$s%")
                  ->orWhere('code', 'like', "%$s%")
            )
            ->when($request->department_id, fn($q, $d) =>
                $q->where('department_id', $d)
            )
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('MasterData/Positions/Index', [
            'positions'   => $positions,
            'departments' => Department::active()->get(['id', 'name']),
            'filters'     => $request->only(['search', 'department_id']),
        ]);
    }

    public function create()
    {
        return Inertia::render('MasterData/Positions/Form', [
            'position'    => null,
            'departments' => Department::active()->get(['id', 'name']),
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'department_id' => 'required|exists:departments,id',
            'name'          => 'required|string|max:100',
            'code'          => 'required|string|max:10|unique:positions,code',
            'base_salary'   => 'required|numeric|min:0',
            'is_active'     => 'boolean',
        ]);

        Position::create($request->all());

        return redirect()->route('master.positions.index')
            ->with('success', 'Jabatan berhasil ditambahkan.');
    }

    public function edit(Position $position)
    {
        return Inertia::render('MasterData/Positions/Form', [
            'position'    => $position->load('department'),
            'departments' => Department::active()->get(['id', 'name']),
        ]);
    }

    public function update(Request $request, Position $position)
    {
        $request->validate([
            'department_id' => 'required|exists:departments,id',
            'name'          => 'required|string|max:100',
            'code'          => 'required|string|max:10|unique:positions,code,' . $position->id,
            'base_salary'   => 'required|numeric|min:0',
            'is_active'     => 'boolean',
        ]);

        $position->update($request->all());

        return redirect()->route('master.positions.index')
            ->with('success', 'Jabatan berhasil diperbarui.');
    }

    public function destroy(Position $position)
    {
        if ($position->employees()->count() > 0) {
            return back()->with('error', 'Jabatan tidak bisa dihapus karena masih digunakan karyawan.');
        }

        $position->delete();

        return back()->with('success', 'Jabatan berhasil dihapus.');
    }
}