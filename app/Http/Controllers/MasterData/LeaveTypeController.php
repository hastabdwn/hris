<?php

namespace App\Http\Controllers\MasterData;

use App\Http\Controllers\Controller;
use App\Models\LeaveType;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeaveTypeController extends Controller
{
    public function index(Request $request)
    {
        $leaveTypes = LeaveType::withCount('leaves')
            ->when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%$s%")
            )
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('MasterData/LeaveTypes/Index', [
            'leaveTypes' => $leaveTypes,
            'filters'    => $request->only('search'),
        ]);
    }

    public function create()
    {
        return Inertia::render('MasterData/LeaveTypes/Form', [
            'leaveType' => null,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'                => 'required|string|max:100|unique:leave_types,name',
            'max_days_per_year'   => 'required|integer|min:1|max:365',
            'is_paid'             => 'boolean',
            'requires_attachment' => 'boolean',
            'is_active'           => 'boolean',
        ]);

        LeaveType::create($request->all());

        return redirect()->route('master.leave-types.index')
            ->with('success', 'Tipe cuti berhasil ditambahkan.');
    }

    public function edit(LeaveType $leaveType)
    {
        return Inertia::render('MasterData/LeaveTypes/Form', [
            'leaveType' => $leaveType,
        ]);
    }

    public function update(Request $request, LeaveType $leaveType)
    {
        $request->validate([
            'name'                => 'required|string|max:100|unique:leave_types,name,' . $leaveType->id,
            'max_days_per_year'   => 'required|integer|min:1|max:365',
            'is_paid'             => 'boolean',
            'requires_attachment' => 'boolean',
            'is_active'           => 'boolean',
        ]);

        $leaveType->update($request->all());

        return redirect()->route('master.leave-types.index')
            ->with('success', 'Tipe cuti berhasil diperbarui.');
    }

    public function destroy(LeaveType $leaveType)
    {
        if ($leaveType->leaves()->count() > 0) {
            return back()->with('error', 'Tipe cuti tidak bisa dihapus karena sudah digunakan.');
        }

        $leaveType->delete();

        return back()->with('success', 'Tipe cuti berhasil dihapus.');
    }
}