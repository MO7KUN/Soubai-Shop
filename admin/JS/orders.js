let apiUrl = window.API_BASE

// Order workflow statuses (values must match the backend)
const ORDER_STATUSES = [
    { value: 'En attente', label: 'قيد المعالجة', cls: 'bg-yellow-50 border-yellow-300 text-yellow-800' },
    { value: 'Confirmé', label: 'تم التأكيد', cls: 'bg-blue-50 border-blue-300 text-blue-800' },
    { value: 'En livraison', label: 'قيد التوصيل', cls: 'bg-indigo-50 border-indigo-300 text-indigo-800' },
    { value: 'Livré', label: 'تم التوصيل', cls: 'bg-green-50 border-green-300 text-green-800' },
    { value: 'Annulé', label: 'تم الالغاء', cls: 'bg-red-50 border-red-300 text-red-800' },
    { value: 'Retourné', label: 'مرتجع', cls: 'bg-gray-100 border-gray-400 text-gray-800' },
];
const statusLabel = (v) => (ORDER_STATUSES.find(s => s.value === v) || {}).label || v || '---';
const statusClass = (v) => (ORDER_STATUSES.find(s => s.value === v) || {}).cls || 'bg-gray-100 border-gray-300';

// Moroccan numbers: 06XXXXXXXX / 07XXXXXXXX -> 2126XXXXXXXX for wa.me
function toWhatsappNumber(phone) {
    let digits = String(phone || '').replace(/\D/g, '');
    if (digits.startsWith('00')) digits = digits.slice(2);
    if (digits.length === 10 && digits.startsWith('0')) digits = '212' + digits.slice(1);
    return digits;
}

// Pre-filled order confirmation message
function whatsappLink(order) {
    const name = order.client?.name || '';
    const msg = `السلام عليكم ${name}،\n` +
        `شكراً على طلبكم من متجر السباعي 🌿\n` +
        `رقم الطلب: ${order.id}\n` +
        `المبلغ الإجمالي: ${order.total_price} درهم (الدفع عند الاستلام)\n\n` +
        `المرجو تأكيد الطلب بالرد بـ "نعم" لنقوم بإرساله في أقرب وقت. شكراً 🙏`;
    return `https://wa.me/${toWhatsappNumber(order.client?.phone)}?text=${encodeURIComponent(msg)}`;
}

// Show the status history of an order
async function showOrderHistory(orderId) {
    Swal.fire({ title: 'جاري التحميل...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });
    try {
        const response = await fetch(apiUrl + `/order/${orderId}`, {
            headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
        });
        if (!response.ok) throw new Error('تعذر جلب سجل الطلب');
        const order = await response.json();
        const rows = (order.status_history || []).map(h => `
            <tr class="border-b">
                <td class="p-2 whitespace-nowrap" dir="ltr">${h.at ? new Date(h.at.replace(' ', 'T')).toLocaleString() : '---'}</td>
                <td class="p-2">${h.from ? statusLabel(h.from) + ' ← ' : ''}<b>${statusLabel(h.to)}</b></td>
                <td class="p-2">${h.by || '---'}</td>
            </tr>`).join('');
        Swal.fire({
            title: `سجل الطلب رقم ${orderId}`,
            width: 650,
            html: rows
                ? `<table class="w-full text-right text-sm"><thead><tr class="bg-gray-100"><th class="p-2">التاريخ</th><th class="p-2">الحالة</th><th class="p-2">بواسطة</th></tr></thead><tbody>${rows}</tbody></table>`
                : 'لا يوجد سجل لهذا الطلب (طلب قديم).',
            confirmButtonText: 'إغلاق',
        });
    } catch (e) {
        Swal.fire({ icon: 'error', title: 'خطأ', text: e.message });
    }
}

async function getOrders() {
    let allOrders = [];
    const tbody = document.getElementById('ordersTableBody');
    tbody.innerHTML = ''
    try {


        const response = await fetch(apiUrl + '/orders', {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": "Bearer " + token,
            }
        });
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({})); // Try to parse error JSON, fallback to empty object
            throw { status: response.status, message: errorData.message || "حدث خطأ أثناء جلب المنتجات" };
        }
        allOrders = await response.json();
        if (allOrders.length > 0) {
            allOrders.forEach(order => {
                tbody.innerHTML += `
                        <tr class="hover:bg-gray-100">
                            <td class="px-6 py-4 text-center">${order.id || '---'}</td>
                            <td class="px-6 py-4 text-center">${order.client?.name || '---'}</td>
                            <td class="px-6 py-4 text-center">
                            <select class="order-status-select p-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-300 ${statusClass(order.status)}" onchange="changeOrderStatus(${order.id}, this)"
                            data-previous-value="${order.status}">
                                ${ORDER_STATUSES.map(s => `<option value="${s.value}" ${order.status == s.value ? "selected" : ""}>${s.label}</option>`).join('')}
                            </select>
                            </td>
                            <td class="px-6 py-4 text-center" dir="ltr">${order.total_price} DH</td>
                            <td class="px-6 py-4 text-center">${new Date(order.created_at).toLocaleDateString()}</td>
                            <td class="p-3 border-b text-center whitespace-nowrap">
                                <button onclick="window.open('newOrder.php?action=edit&order=${order.id}','_self')" title="تعديل"
                                    class="bg-blue-500 text-white text-center px-2 py-1 rounded-full hover:bg-blue-600">
                                    <i class="fas fa-edit"></i>
                                </button>
                                <button onclick="deleteOrder(${order.id})" title="حذف"
                                    class="bg-red-500 text-white text-center px-2 py-1 rounded-full hover:bg-red-600">
                                    <i class="fas fa-trash"></i>
                                </button>
                                <button onclick="showOrderHistory(${order.id})" title="سجل الحالات"
                                    class="bg-gray-500 text-white text-center px-2 py-1 rounded-full hover:bg-gray-600">
                                    <i class="fas fa-history"></i>
                                </button>
                                <a href="orderSlip.html?id=${order.id}" target="_blank" title="طباعة وصل الطلب"
                                    class="bg-purple-500 text-white text-center px-2 py-1 rounded-full hover:bg-purple-600">
                                    <i class="fas fa-print"></i>
                                </a>
                                <a href="tel:${order.client?.phone}" title="اتصال"
                                    class="bg-cyan-400 text-white text-center ml-2 px-1 py-1 rounded-full hover:bg-cyan-600">
                                    <i class="fas fa-phone"></i>
                                </a>
                                <a href="${whatsappLink(order)}" target="_blank" title="تأكيد عبر واتساب"
                                    class="bg-green-500 text-white text-center  px-2 py-1 rounded-full hover:bg-green-600">
                                    <i class="fab fa-whatsapp"></i>
                                </a>
                            </td>
                        </tr>
                    `;
            })

            $('#ordersTable').DataTable().destroy();
            // Initialize DataTable FIRST
            const table = $('#ordersTable').DataTable({
                dom: 't', // إخفاء عناصر التحكم الافتراضية
                paging: true,
                searching: true,
                info: true, // تفعيل معلومات العناصر
                lengthMenu: [10, 25, 50, 100], // خيارات عدد الصفوف
                lengthChange: true, // تفعيل تغيير عدد الصفوف
                pageLength: 10, // القيمة الافتراضية
                pagingType: 'full_numbers',
                order: [],
                language: {
                    "paginate": {
                        "previous": "السابق",
                        "next": "التالي"
                    },
                    "search": "ابحث:",
                    "emptyTable": "لا توجد بيانات متاحة",
                    "zeroRecords": "لم يتم العثور على نتائج مطابقة",
                    "info": "عرض _START_ إلى _END_ من إجمالي _TOTAL_ عنصر",
                    "infoEmpty": "عرض 0 إلى 0 من 0 عنصر",
                    "infoFiltered": "(تمت التصفية من إجمالي _MAX_ عنصر)",
                    "lengthMenu": "عرض _MENU_ عنصر لكل صفحة"
                }
            });

            // إضافة عنصر اختيار عدد الصفوف المخصص
            $('#customPagination').prepend(`
            <div class="page-length-selector">
                <select id="rowCountSelect" class="your-select-style">
                    <option value="10">10 عناصر/الصفحة</option>
                    <option value="25">25 عناصر/الصفحة</option>
                    <option value="50">50 عناصر/الصفحة</option>
                    <option value="100">100 عناصر/الصفحة</option>
                </select>
            </div>
        `);

            // تحديث عدد الصفوف عند التغيير
            $('#rowCountSelect').on('change', function () {
                table.page.len(this.value).draw();
            });

            // تحديث المعلومات عند التغيير
            table.on('draw', function () {
                const info = table.page.info();
                $('#pageInfo').html(`
                عرض ${info.start + 1} إلى ${info.end} 
                من إجمالي ${info.recordsTotal} عنصر
            `);

                // تحديث القيمة المحددة في ال select
                $('#rowCountSelect').val(info.length);
            });

            // Now connect your custom elements AFTER initialization
            // Custom search
            $('#ordersTable-search').on('keyup', function () {
                table.search(this.value).draw();
            });

            // Custom pagination controls
            $('#prevPage').on('click', function () {
                table.page('previous').draw('page');
            });

            $('#nextPage').on('click', function () {
                table.page('next').draw('page');
            });

            // Update page info on page change
            table.on('draw', function () {
                const info = table.page.info();
                $('#pageInfo').text(`الصفحة ${info.page + 1} من ${info.pages}`);
            });

            // Initial page info update
            // const initialInfo = table.page.info();
            // $('#pageInfo').text(`Page ${initialInfo.page + 1} of ${initialInfo.pages}`);
        } else {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center py-3">لا توجد طلبات.</td></tr>`;
        }
    } catch (error) {
        console.error("❌ Error fetching products:", error); // Log the full error for debugging
        errorsHandler(error.status || 500);
        tbody.innerHTML = `
          <tr>
            <td colspan="100%" class="py-6 text-center text-red-500 font-semibold bg-red-50 border border-red-200 rounded">
                ⚠️ هناك مشكلة في الخادم، يرجى المحاولة لاحقًا أو التواصل مع الدعم الفني.
            </td>
          </tr>
        `;
        throw new Error(`Error occurred while fetching products: ${error.message}`);
    }
}

document.addEventListener('DOMContentLoaded', getOrders)
async function changeOrderStatus(orderId, selectElement) {
    const previousValue = selectElement.dataset.previousValue || selectElement.value; // Store the initial value

    // Confirmation before proceeding
    const confirmChange = await Swal.fire({
        icon: "warning",
        title: "تأكيد التغيير",
        text: "هل تريد فعلاً تغيير حالة الطلب؟",
        showCancelButton: true,
        confirmButtonText: "نعم",
        cancelButtonText: "إلغاء",
    });

    if (!confirmChange.isConfirmed) {
        selectElement.value = previousValue; // Restore the previous value on cancel
        return;
    }

    try {
        const response = await fetch(apiUrl + `/order/${orderId}/edit`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify({ status: selectElement.value }),
        });

        const data = await response.json().catch(() => ({})); // Handle potential invalid JSON response

        if (response.ok) {
            // Remember the new value and recolor the select
            selectElement.dataset.previousValue = selectElement.value;
            selectElement.className = `order-status-select p-2 rounded-lg border focus:outline-none focus:ring-2 focus:ring-blue-300 ${statusClass(selectElement.value)}`;
            return Swal.fire({
                icon: "success",
                title: "تم التحديث",
                text: data.message || "تم تحديث حالة الطلب بنجاح",
                timer: 1500,
                showConfirmButton: false,
            });
        }

        // Failed: put the select back to its previous status
        selectElement.value = previousValue;

        // Handle specific error cases
        if (response.status === 404) {
            return Swal.fire({ icon: "error", title: "خطأ", text: "الطلب غير موجود" });
        }

        if (response.status === 403) {
            return Swal.fire({ icon: "error", title: "خطأ", text: "غير مصرح لك بتنفيذ هذا الإجراء" });
        }

        if (response.status === 422) {
            return Swal.fire({ icon: "error", title: "خطأ", text: data.message || "البيانات غير صحيحة" });
        }

        // Default error handling
        throw new Error(data.message || "فشل في تغيير حالة الطلب");

    } catch (error) {
        console.error("❌ حدث خطأ:", error);
        selectElement.value = previousValue;
        Swal.fire({
            icon: "error",
            title: "خطأ",
            text: error.message || "حدث خطأ غير متوقع، يرجى المحاولة لاحقًا",
        });
    }
}

async function deleteOrder(id) {
    // Show confirmation pop-up
    const confirmDelete = await Swal.fire({
        icon: "warning",
        title: "تأكيد الحذف",
        text: "هل أنت متأكد أنك تريد حذف هذا الطلب؟",
        showCancelButton: true,
        confirmButtonText: "نعم، احذف",
        cancelButtonText: "إلغاء",
    });

    if (!confirmDelete.isConfirmed) {
        return; // Exit if the user cancels
    }

    try {
        // Show loading pop-up
        Swal.fire({
            title: "جاري الحذف...",
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            },
        });

        // Send delete request
        const response = await fetch(apiUrl + `/order/${id}`, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
        });

        const data = await response.json().catch(() => ({})); // Handle potential invalid JSON response

        if (response.ok) {
            // Show success pop-up
            Swal.fire({
                icon: "success",
                title: "تم الحذف",
                text: "تم حذف الطلب بنجاح",
                timer: 1500,
                showConfirmButton: false,
            });

            // Destroy the existing DataTable instance before refetching orders
            $('#ordersTable').DataTable().destroy();

            // Optionally refresh the orders list or remove the deleted row
            getOrders();
        } else {
            // Handle specific error cases
            if (response.status === 404) {
                return Swal.fire({ icon: "error", title: "خطأ", text: "الطلب غير موجود" });
            }

            if (response.status === 403) {
                return Swal.fire({ icon: "error", title: "خطأ", text: "غير مصرح لك بتنفيذ هذا الإجراء" });
            }

            // Default error handling
            throw new Error(data.message || "فشل في حذف الطلب");
        }
    } catch (error) {
        console.error("❌ حدث خطأ أثناء الحذف:", error);
        Swal.fire({
            icon: "error",
            title: "خطأ",
            text: error.message || "حدث خطأ غير متوقع، يرجى المحاولة لاحقًا",
        });
    }
}
