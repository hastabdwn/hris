<?php

namespace App\Http\Controllers;

use App\Models\Department;
use App\Models\Employee;
use App\Models\EmployeeSalary;
use App\Models\EmployeeSalaryComponent;
use App\Models\Position;
use App\Models\SalaryComponent;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $employees = Employee::with(['department', 'position'])
            ->when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%$s%")
                  ->orWhere('nik', 'like', "%$s%")
                  ->orWhere('email', 'like', "%$s%")
            )
            ->when($request->department_id, fn($q, $d) =>
                $q->where('department_id', $d)
            )
            ->when($request->status, fn($q, $s) =>
                $q->where('status', $s)
            )
            ->when($request->employment_type, fn($q, $t) =>
                $q->where('employment_type', $t)
            )
            ->latest()
            ->paginate(15)
            ->withQueryString();

        return Inertia::render('Employees/Index', [
            'employees'   => $employees,
            'departments' => Department::active()->get(['id', 'name']),
            'filters'     => $request->only(['search', 'department_id', 'status', 'employment_type']),
            'summary'     => [
                'total'    => Employee::count(),
                'active'   => Employee::where('status', 'active')->count(),
                'inactive' => Employee::where('status', 'inactive')->count(),
                'resigned' => Employee::where('status', 'resigned')->count(),
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('Employees/Form', [
            'employee'         => null,
            'departments'      => Department::active()->with(['positions' => fn($q) => $q->active()])->get(),
            'salaryComponents' => SalaryComponent::active()->get(),
            'ptkpOptions'      => ['TK0','TK1','TK2','TK3','K0','K1','K2','K3'],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nik'              => 'required|string|max:20|unique:employees,nik',
            'name'             => 'required|string|max:100',
            'email'            => 'required|email|unique:employees,email',
            'phone'            => 'nullable|string|max:20',
            'gender'           => 'required|in:male,female',
            'birth_date'       => 'required|date',
            'birth_place'      => 'nullable|string|max:100',
            'address'          => 'nullable|string',
            'ktp_number'       => 'nullable|string|max:20|unique:employees,ktp_number',
            'npwp_number'      => 'nullable|string|max:20',
            'bpjs_kesehatan'   => 'nullable|string|max:30',
            'bpjs_ketenagakerjaan' => 'nullable|string|max:30',
            'department_id'    => 'required|exists:departments,id',
            'position_id'      => 'required|exists:positions,id',
            'join_date'        => 'required|date',
            'employment_type'  => 'required|in:permanent,contract,internship',
            'marital_status'   => 'required|in:single,married,divorced',
            'dependents'       => 'integer|min:0|max:3',
            'ptkp_status'      => 'required|in:TK0,TK1,TK2,TK3,K0,K1,K2,K3',
            'bank_name'        => 'nullable|string|max:50',
            'bank_account'     => 'nullable|string|max:30',
            'photo'            => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'basic_salary'     => 'required|numeric|min:0',
            'components'       => 'nullable|array',
            'components.*.salary_component_id' => 'exists:salary_components,id',
            'components.*.amount'              => 'numeric|min:0',
            // User login karyawan (opsional)
            'create_user'      => 'boolean',
        ]);

        DB::transaction(function () use ($validated, $request) {
            // Upload foto
            if ($request->hasFile('photo')) {
                $validated['photo'] = $request->file('photo')->store('employees/photos', 'public');
            }

            // Buat user login jika diminta
            if ($validated['create_user'] ?? false) {
                $user = User::create([
                    'name'     => $validated['name'],
                    'email'    => $validated['email'],
                    'password' => Hash::make('password'),
                ]);
                $user->assignRole('staff');
                $validated['user_id'] = $user->id;
            }

            $employee = Employee::create($validated);

            // Simpan gaji pokok
            $employee->salaries()->create([
                'basic_salary'   => $validated['basic_salary'],
                'effective_date' => $validated['join_date'],
                'is_active'      => true,
            ]);

            // Simpan komponen gaji
            if (!empty($validated['components'])) {
                foreach ($validated['components'] as $comp) {
                    if (!empty($comp['amount']) && $comp['amount'] > 0) {
                        EmployeeSalaryComponent::create([
                            'employee_id'          => $employee->id,
                            'salary_component_id'  => $comp['salary_component_id'],
                            'amount'               => $comp['amount'],
                        ]);
                    }
                }
            }
        });

        return redirect()->route('employees.index')
            ->with('success', 'Karyawan berhasil ditambahkan.');
    }

    public function show(Employee $employee)
    {
        $employee->load([
            'department',
            'position',
            'activeSalary',
            'salaryComponents.component',
            'attendances' => fn($q) => $q->latest()->limit(10),
            'leaves'      => fn($q) => $q->with('leaveType')->latest()->limit(5),
            'payrollDetails' => fn($q) => $q->with('payroll')->latest()->limit(6),
        ]);

        return Inertia::render('Employees/Show', [
            'employee' => $employee,
        ]);
    }

    public function edit(Employee $employee)
    {
        $employee->load(['salaryComponents.component', 'activeSalary']);

        return Inertia::render('Employees/Form', [
            'employee'         => $employee,
            'departments'      => Department::active()->with(['positions' => fn($q) => $q->active()])->get(),
            'salaryComponents' => SalaryComponent::active()->get(),
            'ptkpOptions'      => ['TK0','TK1','TK2','TK3','K0','K1','K2','K3'],
        ]);
    }

    public function update(Request $request, Employee $employee)
    {
        $validated = $request->validate([
            'nik'             => 'required|string|max:20|unique:employees,nik,' . $employee->id,
            'name'            => 'required|string|max:100',
            'email'           => 'required|email|unique:employees,email,' . $employee->id,
            'phone'           => 'nullable|string|max:20',
            'gender'          => 'required|in:male,female',
            'birth_date'      => 'required|date',
            'birth_place'     => 'nullable|string|max:100',
            'address'         => 'nullable|string',
            'ktp_number'      => 'nullable|string|max:20|unique:employees,ktp_number,' . $employee->id,
            'npwp_number'     => 'nullable|string|max:20',
            'bpjs_kesehatan'  => 'nullable|string|max:30',
            'bpjs_ketenagakerjaan' => 'nullable|string|max:30',
            'department_id'   => 'required|exists:departments,id',
            'position_id'     => 'required|exists:positions,id',
            'join_date'       => 'required|date',
            'employment_type' => 'required|in:permanent,contract,internship',
            'marital_status'  => 'required|in:single,married,divorced',
            'dependents'      => 'integer|min:0|max:3',
            'ptkp_status'     => 'required|in:TK0,TK1,TK2,TK3,K0,K1,K2,K3',
            'bank_name'       => 'nullable|string|max:50',
            'bank_account'    => 'nullable|string|max:30',
            'status'          => 'required|in:active,inactive,resigned',
            'photo'           => 'nullable|image|mimes:jpg,jpeg,png|max:2048',
            'basic_salary'    => 'required|numeric|min:0',
            'components'      => 'nullable|array',
            'components.*.salary_component_id' => 'exists:salary_components,id',
            'components.*.amount'              => 'numeric|min:0',
        ]);

        DB::transaction(function () use ($validated, $request, $employee) {
            // Upload foto baru
            if ($request->hasFile('photo')) {
                if ($employee->photo) {
                    Storage::disk('public')->delete($employee->photo);
                }
                $validated['photo'] = $request->file('photo')->store('employees/photos', 'public');
            }

            $employee->update($validated);

            // Update gaji pokok — nonaktifkan yang lama, buat yang baru
            $currentSalary = $employee->activeSalary;
            if (!$currentSalary || $currentSalary->basic_salary != $validated['basic_salary']) {
                $employee->salaries()->update(['is_active' => false]);
                $employee->salaries()->create([
                    'basic_salary'   => $validated['basic_salary'],
                    'effective_date' => now()->toDateString(),
                    'is_active'      => true,
                ]);
            }

            // Sync komponen gaji
            $employee->salaryComponents()->delete();
            if (!empty($validated['components'])) {
                foreach ($validated['components'] as $comp) {
                    if (!empty($comp['amount']) && $comp['amount'] > 0) {
                        EmployeeSalaryComponent::create([
                            'employee_id'         => $employee->id,
                            'salary_component_id' => $comp['salary_component_id'],
                            'amount'              => $comp['amount'],
                        ]);
                    }
                }
            }
        });

        return redirect()->route('employees.show', $employee)
            ->with('success', 'Data karyawan berhasil diperbarui.');
    }

    public function destroy(Employee $employee)
    {
        if ($employee->photo) {
            Storage::disk('public')->delete($employee->photo);
        }

        $employee->delete();

        return redirect()->route('employees.index')
            ->with('success', 'Karyawan berhasil dihapus.');
    }
}