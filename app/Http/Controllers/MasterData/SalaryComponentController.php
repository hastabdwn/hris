<?php

namespace App\Http\Controllers\MasterData;

use App\Http\Controllers\Controller;
use App\Models\SalaryComponent;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SalaryComponentController extends Controller
{
    public function index(Request $request)
    {
        $components = SalaryComponent::when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%$s%")
                  ->orWhere('code', 'like', "%$s%")
            )
            ->when($request->type, fn($q, $t) =>
                $q->where('type', $t)
            )
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('MasterData/SalaryComponents/Index', [
            'components' => $components,
            'filters'    => $request->only(['search', 'type']),
        ]);
    }

    public function create()
    {
        return Inertia::render('MasterData/SalaryComponents/Form', [
            'component' => null,
        ]);
    }

    public function store(Request $request)
    {
        $request->validate([
            'name'       => 'required|string|max:100',
            'code'       => 'required|string|max:10|unique:salary_components,code',
            'type'       => 'required|in:allowance,deduction',
            'is_taxable' => 'boolean',
            'is_fixed'   => 'boolean',
            'amount'     => 'required|numeric|min:0',
            'is_active'  => 'boolean',
        ]);

        SalaryComponent::create($request->all());

        return redirect()->route('master.salary-components.index')
            ->with('success', 'Komponen gaji berhasil ditambahkan.');
    }

    public function edit(SalaryComponent $salaryComponent)
    {
        return Inertia::render('MasterData/SalaryComponents/Form', [
            'component' => $salaryComponent,
        ]);
    }

    public function update(Request $request, SalaryComponent $salaryComponent)
    {
        $request->validate([
            'name'       => 'required|string|max:100',
            'code'       => 'required|string|max:10|unique:salary_components,code,' . $salaryComponent->id,
            'type'       => 'required|in:allowance,deduction',
            'is_taxable' => 'boolean',
            'is_fixed'   => 'boolean',
            'amount'     => 'required|numeric|min:0',
            'is_active'  => 'boolean',
        ]);

        $salaryComponent->update($request->all());

        return redirect()->route('master.salary-components.index')
            ->with('success', 'Komponen gaji berhasil diperbarui.');
    }

    public function destroy(SalaryComponent $salaryComponent)
    {
        $salaryComponent->delete();

        return back()->with('success', 'Komponen gaji berhasil dihapus.');
    }
}