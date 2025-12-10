// --- Global State & Constants ---
// This data will be lost on refresh, as it's stored only in memory.
window.patientData = [
    // Mock patient data for initial display
    {
        id: 'P001',
        name: 'Alice Johnson',
        dob: '1985-04-12',
        gender: 'Female',
        address: '123 Main St, Anytown',
        phone: '555-0101',
        email: 'alice@example.com',
        history: 'Chronic migraines, Penicillin allergy. ID: P001',
    },
    {
        id: 'P002',
        name: 'Robert Smith',
        dob: '1992-11-20',
        gender: 'Male',
        address: '456 Oak Ave, Somewhere',
        phone: '555-0202',
        email: 'robert@example.com',
        history: 'Seasonal allergies. Unique ID: P002',
    }
];
window.doctorData = [
    { id: 'D001', name: 'Dr. Evelyn Reed', specialization: 'Cardiology', schedule: 'Mon, Wed, Fri' },
    { id: 'D002', name: 'Dr. Marcus Cole', specialization: 'Neurology', schedule: 'Tue, Thu' },
    { id: 'D003', name: 'Dr. Sofia Chen', specialization: 'Pediatrics', schedule: 'Mon-Fri' },
];

window.isLoggedIn = false;


// --- Modal Implementation (Replaces alert() and confirm()) ---
const modal = document.getElementById('custom-modal');
const modalTitle = document.getElementById('modal-title');
const modalMessage = document.getElementById('modal-message');
const modalConfirm = document.getElementById('modal-confirm');
const modalCancel = document.getElementById('modal-cancel');

window.showModal = (title, message, isConfirmation = false) => {
    return new Promise(resolve => {
        modalTitle.textContent = title;
        modalMessage.textContent = message;
        
        modalCancel.onclick = () => {
            modal.classList.add('hidden');
            resolve(false);
        };
        modalConfirm.onclick = () => {
            modal.classList.add('hidden');
            resolve(true);
        };

        if (isConfirmation) {
            modalCancel.classList.remove('hidden');
            modalConfirm.textContent = 'Confirm';
            modalConfirm.classList.remove('bg-indigo-600');
            modalConfirm.classList.add('bg-red-600', 'hover:bg-red-700');
        } else {
            modalCancel.classList.add('hidden');
            modalConfirm.textContent = 'OK';
            modalConfirm.classList.add('bg-indigo-600', 'hover:bg-indigo-700');
            modalConfirm.classList.remove('bg-red-600', 'hover:bg-red-700');
        }

        modal.classList.remove('hidden');
    });
};

window.showConfirmationModal = (title, message) => {
    return window.showModal(title, message, true);
};


// --- Utility Functions ---

// Helper to get age from DOB string
window.calculateAge = (dobString) => {
    const birthDate = new Date(dobString);
    const today = new Date();
    if (isNaN(birthDate)) return 'N/A';
    
    let age = today.getFullYear() - birthDate.getFullYear();
    const m = today.getMonth() - birthDate.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        age--;
    }
    return age;
}

// Generates a simple unique ID
window.generateUniqueId = () => {
    // Generate a simple alphanumeric ID for the demo
    const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
    return 'PMS-' + randomSuffix;
}


// --- Data Rendering ---

window.createPatientCard = (patient) => {
    const card = document.createElement('div');
    card.className = 'bg-white p-5 rounded-xl shadow-lg border-t-4 border-indigo-500 hover:shadow-xl transition duration-150';
    
    const age = window.calculateAge(patient.dob);
    // Attempt to display either an explicit ID or the internal ID
    const patientIdNote = (patient.history || '').split('\n').find(line => line.toLowerCase().includes('id:')) || `Internal ID: ${patient.id}`;

    card.innerHTML = `
        <div class="flex justify-between items-start mb-3">
            <h3 class="text-xl font-bold text-gray-800">${patient.name}</h3>
            <span class="text-xs font-medium bg-indigo-100 text-indigo-800 px-2 py-1 rounded-full">${age} yrs / ${patient.gender || 'Unknown'}</span>
        </div>
        <p class="text-xs text-gray-500 mb-1 font-semibold">${patientIdNote}</p>
        <p class="text-sm text-gray-500 mb-1">DOB: ${patient.dob}</p>
        <p class="text-sm text-gray-500 mb-3">Contact: ${patient.phone}</p>
        <p class="text-sm text-gray-600 truncate mb-4 italic">
            <span class="font-semibold">Address:</span> ${patient.address || 'N/A'}
        </p>
        <div class="flex justify-end space-x-2">
            <button onclick="window.switchView('add-patient', '${patient.id}')"
                    class="text-sm text-indigo-600 hover:text-indigo-800 transition font-medium p-1 rounded-lg hover:bg-indigo-50">
                Edit
            </button>
            <button onclick="window.deletePatient('${patient.id}', '${patient.name}')"
                    class="text-sm text-red-600 hover:text-red-800 transition font-medium p-1 rounded-lg hover:bg-red-50">
                Delete
            </button>
        </div>
    `;
    return card;
};

window.renderPatientList = (patients) => {
    const container = document.getElementById('patient-list-container');
    const message = document.getElementById('no-patients-message');
    if (!container || !message) return;

    container.innerHTML = '';
    
    if (!patients || patients.length === 0) {
        message.classList.remove('hidden');
        return;
    }
    message.classList.add('hidden');

    // Sort by name before rendering
    patients.sort((a, b) => a.name.localeCompare(b.name));

    patients.forEach(patient => {
        container.appendChild(window.createPatientCard(patient));
    });
};

window.renderDoctorList = (doctors) => {
    const container = document.getElementById('doctor-list-container');
    if (!container) return;
    container.innerHTML = '';
    doctors.forEach(doctor => {
        container.appendChild(window.createDoctorCard(doctor));
    });
};

window.createDoctorCard = (doctor) => {
    const card = document.createElement('div');
    card.className = 'bg-gray-50 p-6 rounded-xl shadow-md border-l-4 border-green-500';
    
    card.innerHTML = `
        <div class="flex items-center mb-3">
            <svg class="w-8 h-8 mr-3 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 14v3m4-3v3m4-3v3M21 10h-5m-5 0H3M6 7h12a3 3 0 013 3v4a3 3 0 01-3 3H6a3 3 0 01-3-3v-4a3 3 0 013-3z"></path></svg>
            <h3 class="text-xl font-bold text-gray-800">Dr. ${doctor.name}</h3>
        </div>
        <p class="text-sm text-indigo-600 font-semibold mb-2">${doctor.specialization}</p>
        <p class="text-sm text-gray-600 mb-4">Schedule: ${doctor.schedule}</p>
        <button class="w-full bg-indigo-500 text-white py-2 rounded-lg text-sm hover:bg-indigo-600 transition duration-150">
            View Assigned Patients & Add Notes
        </button>
    `;
    return card;
};


// --- CRUD Operations (Local State) ---

window.savePatient = async (patient) => {
    if (patient.id) {
        // Update existing patient
        const index = window.patientData.findIndex(p => p.id === patient.id);
        if (index > -1) {
            window.patientData[index] = { ...window.patientData[index], ...patient };
            window.showModal('Success', `${patient.name}'s profile has been updated.`);
        }
    } else {
        // Add new patient
        patient.id = window.generateUniqueId();
        window.patientData.push(patient);
        window.showModal('Success', `${patient.name} has been successfully registered.`);
    }
    window.switchView('patients');
};

window.deletePatient = async (patientId, patientName) => {
     const confirmed = await window.showConfirmationModal('Confirm Deletion', `Are you sure you want to permanently delete the profile for ${patientName}?`);
    
    if (!confirmed) return;

    // Delete patient locally
    window.patientData = window.patientData.filter(p => p.id !== patientId);
    window.showModal('Success', `${patientName} has been deleted.`);
    window.switchView('patients'); // Re-render the list
};


// --- Filtering & UI Control ---

window.filterPatients = () => {
    const searchTerm = document.getElementById('patient-search').value.toLowerCase();
    if (!window.patientData) return;

    const filtered = window.patientData.filter(patient => 
        patient.name.toLowerCase().includes(searchTerm) ||
        (patient.phone && patient.phone.includes(searchTerm)) ||
        (patient.address && patient.address.toLowerCase().includes(searchTerm)) ||
        (patient.history && patient.history.toLowerCase().includes(searchTerm)) ||
        (window.calculateAge(patient.dob).toString() === searchTerm)
    );
    window.renderPatientList(filtered);
};


window.switchView = (targetView, itemId = null) => {
    // Manage Sidebar visibility
    const sidebar = document.getElementById('sidebar');
    if (targetView === 'login') {
        sidebar.classList.add('hidden');
        sidebar.classList.remove('flex');
    } else {
        sidebar.classList.remove('hidden');
        sidebar.classList.add('flex');
    }

    // Hide all views
    document.querySelectorAll('.view-content').forEach(el => el.classList.add('hidden'));
    
    // Remove active style from all nav items
    document.querySelectorAll('.nav-item').forEach(el => {
        el.classList.remove('bg-indigo-100', 'text-indigo-700', 'font-semibold', 'shadow-md');
        el.classList.add('text-gray-700', 'hover:bg-gray-100', 'hover:text-indigo-600');
    });

    // Show the target view
    const viewElement = document.getElementById(`view-${targetView}`);
    if (viewElement) {
        viewElement.classList.remove('hidden');
        
        // Set active style for the corresponding nav item
        const navItem = document.querySelector(`.nav-item[data-view="${targetView}"]`);
        if (navItem) {
            navItem.classList.add('bg-indigo-100', 'text-indigo-700', 'font-semibold', 'shadow-md');
            navItem.classList.remove('text-gray-700', 'hover:bg-gray-100', 'hover:text-indigo-600');
        }

        // Special handling for the Patient Form (Add vs. Edit)
        if (targetView === 'add-patient') {
            const form = document.getElementById('patient-form');
            form.reset();
            document.getElementById('patient-id').value = '';
            document.getElementById('patient-form-title').textContent = 'Add New Patient';
            document.getElementById('save-button').textContent = 'Save Patient';

            if (itemId) {
                const patient = window.patientData.find(p => p.id === itemId);
                if (patient) {
                    document.getElementById('patient-id').value = patient.id;
                    document.getElementById('name').value = patient.name || '';
                    document.getElementById('dob').value = patient.dob || '';
                    document.getElementById('phone').value = patient.phone || '';
                    document.getElementById('email').value = patient.email || '';
                    document.getElementById('history').value = patient.history || '';
                    document.getElementById('address').value = patient.address || '';
                    document.getElementById('gender').value = patient.gender || '';
                    document.getElementById('patient-form-title').textContent = `Edit Patient: ${patient.name}`;
                    document.getElementById('save-button').textContent = 'Update Profile';
                }
            }
        }
        
        // Render content for the main views
        if (targetView === 'patients') {
             window.renderPatientList(window.patientData);
        } else if (targetView === 'doctors') {
             window.renderDoctorList(window.doctorData);
        }
    }
};

window.logout = () => {
    window.isLoggedIn = false;
    window.switchView('login');
    window.showModal('Logged Out', 'You have been successfully logged out.');
};

// --- Initialization and Event Listeners ---

document.addEventListener('DOMContentLoaded', () => {
    // Patient Form Submission
    const patientForm = document.getElementById('patient-form');
    if (patientForm) {
        patientForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const patient = {
                id: document.getElementById('patient-id').value || null,
                name: document.getElementById('name').value.trim(),
                dob: document.getElementById('dob').value,
                gender: document.getElementById('gender').value,
                address: document.getElementById('address').value.trim(),
                phone: document.getElementById('phone').value.trim(),
                email: document.getElementById('email').value.trim(),
                history: document.getElementById('history').value.trim(),
            };

            if (!patient.name || !patient.dob || !patient.phone || !patient.gender) {
                window.showModal('Validation Error', 'Please fill in Name, DOB, Phone, and Gender.');
                return;
            }

            window.savePatient(patient);
        });
    }

    // Simulated Login
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            // Since there is no backend, any input logs in successfully.
            window.isLoggedIn = true;
            window.switchView('patients');
        });
    }

    // Initial View
    window.switchView('login');
});