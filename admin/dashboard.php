<!DOCTYPE html>
<html lang="ar" dir="rtl">

<head>
    <script src="../config.js"></script>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>لوحة التحكم - Soubai Shop</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css">

    <style>
    body {
        font-family: 'Tajawal', sans-serif;
        padding-top: 64px;
    }

    /* Add padding for navbar */
    </style>


</head>

<body class="bg-gray-100 text-black flex flex-col min-h-screen">
    <?php include 'components/header.html'; ?>

    <!-- Main Content -->
    <div class="p-6 md:mr-64">
        <!-- Add margin-top for navbar -->
        <h1 class="text-center text-2xl font-bold text-gray-800 mb-4">
            <i class="fas fa-tachometer-alt text-yellow-400"></i> الصفحة
            الرئيسية
        </h1>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            <!-- Total Orders -->
            <div class="bg-white p-6 rounded-lg shadow">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-gray-500">إجمالي الطلبات</p>
                        <p class="text-2xl font-bold" id="totalOrders"></p>
                    </div>
                    <div class="bg-yellow-400 py-1.5 px-2 rounded-full">
                        <i class="fas fa-shopping-cart text-white rounded-full"></i>
                    </div>
                </div>
            </div>

            <!-- Total Revenue -->
            <div class="bg-white p-6 rounded-lg shadow">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-gray-500">إجمالي الإيرادات</p>
                        <p class="text-2xl font-bold"><span id="totalRevenue" dir="ltr"></span></p>
                    </div>
                    <div class="bg-green-500 py-1.5 px-3 rounded-full">
                        <i class="fas fa-dollar-sign text-white rounded-full"></i>
                    </div>
                </div>
            </div>

            <!-- Total Customers -->
            <div class="bg-white p-6 rounded-lg shadow">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-gray-500">إجمالي العملاء</p>
                        <p class="text-2xl font-bold" id="totalCustomers"></p>
                    </div>
                    <div class="bg-blue-500 py-1.5 px-2 rounded-full">
                        <i class="fas fa-users text-white rounded-full"></i>
                    </div>
                </div>
            </div>

            <!-- Pending Orders -->
            <div class="bg-white p-6 rounded-lg shadow">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="text-gray-500">الطلبات المعلقة</p>
                        <p class="text-2xl font-bold" id="pendingOrders"></p>
                    </div>
                    <div class="bg-red-500 py-1.5 px-2.5 rounded-full">
                        <i class="fas fa-exclamation-circle text-white rounded-full"></i>
                    </div>
                </div>
            </div>
        </div>

        <!-- Business KPIs -->
        <div class="bg-white rounded-lg shadow mb-6 p-4">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 class="text-xl font-bold text-gray-800"><i class="fas fa-chart-line text-yellow-400"></i> مؤشرات الأداء</h2>
                <div class="flex flex-wrap items-center gap-2 text-sm">
                    <select id="kpiPreset" class="border rounded-lg p-2">
                        <option value="7">آخر 7 أيام</option>
                        <option value="30" selected>آخر 30 يوم</option>
                        <option value="month">هذا الشهر</option>
                        <option value="90">آخر 90 يوم</option>
                        <option value="custom">فترة مخصصة</option>
                    </select>
                    <input type="date" id="kpiFrom" class="border rounded-lg p-2">
                    <span>←</span>
                    <input type="date" id="kpiTo" class="border rounded-lg p-2">
                </div>
            </div>

            <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
                <div class="bg-green-50 rounded-lg p-3"><p class="text-gray-500 text-sm">رقم المعاملات (مسلّم)</p><p class="text-xl font-bold" dir="ltr" id="kpiRevenue">--</p></div>
                <div class="bg-emerald-50 rounded-lg p-3"><p class="text-gray-500 text-sm">الربح</p><p class="text-xl font-bold" dir="ltr" id="kpiProfit">--</p><p class="text-xs text-gray-500" id="kpiMargin"></p></div>
                <div class="bg-blue-50 rounded-lg p-3"><p class="text-gray-500 text-sm">متوسط قيمة الطلب</p><p class="text-xl font-bold" dir="ltr" id="kpiAov">--</p></div>
                <div class="bg-yellow-50 rounded-lg p-3"><p class="text-gray-500 text-sm">عدد الطلبات</p><p class="text-xl font-bold" id="kpiOrders">--</p></div>
                <div class="bg-indigo-50 rounded-lg p-3"><p class="text-gray-500 text-sm">نسبة التأكيد</p><p class="text-xl font-bold" id="kpiConfirm">--</p></div>
                <div class="bg-teal-50 rounded-lg p-3"><p class="text-gray-500 text-sm">نسبة التوصيل</p><p class="text-xl font-bold" id="kpiDelivery">--</p></div>
                <div class="bg-red-50 rounded-lg p-3"><p class="text-gray-500 text-sm">نسبة الإرجاع</p><p class="text-xl font-bold" id="kpiReturn">--</p></div>
                <div class="bg-gray-50 rounded-lg p-3"><p class="text-gray-500 text-sm">حسب الحالة</p><div class="text-xs leading-5" id="kpiByStatus">--</div></div>
            </div>
            <p class="text-xs text-orange-600 mb-3 hidden" id="kpiMissingCost"></p>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <h3 class="font-bold text-gray-700 mb-2">أفضل المدن</h3>
                    <table class="w-full text-right text-sm"><thead><tr class="bg-gray-100"><th class="p-2">المدينة</th><th class="p-2 text-center">الطلبات</th><th class="p-2 text-center">المبلغ</th></tr></thead><tbody id="kpiCities"></tbody></table>
                </div>
                <div>
                    <h3 class="font-bold text-gray-700 mb-2">أفضل المنتجات</h3>
                    <table class="w-full text-right text-sm"><thead><tr class="bg-gray-100"><th class="p-2">المنتج</th><th class="p-2 text-center">الكمية</th><th class="p-2 text-center">المبلغ</th></tr></thead><tbody id="kpiProducts"></tbody></table>
                </div>
            </div>
        </div>

        <!-- Recent Orders Table -->
        <div class="bg-white rounded-lg shadow">
            <h2 class="p-4 text-xl font-bold text-gray-800">الطلبات
                الأخيرة</h2>
            <div class="overflow-x-auto p-2">
                <table class="w-full border-collapse text-right">
                    <thead>
                        <tr class="bg-gray-200">
                            <th class="p-3 text-center border-b whitespace-nowrap">اسم
                                العميل</th>
                            <th class="p-3 text-center border-b whitespace-nowrap">رقم
                                الهاتف</th>
                            <th class="p-3 text-center border-b whitespace-nowrap">إجمالي
                                الطلب</th>
                            <th class="p-3 text-center border-b whitespace-nowrap">المدينة</th>
                            <th class="p-3 text-center border-b whitespace-nowrap">التاريخ</th>
                            <th class="p-3 text-center border-b whitespace-nowrap">حالة
                                الطلب</th>
                            <th></th>
                        </tr>
                    </thead>
                    <tbody id="recentOrders">
                        <tr>
                            <td colspan="7" class="text-center">
                                <div id="loadingAnimation" class="text-blue-500 mt-8 mb-6 items-center" dir="rtl">
                                    <i class="fa-solid fa-spinner fa-spin fa-2x"></i>
                                    <span class="ml-2">تحميل...</span>
                                </div>
                            </td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
            <!-- best selling products -->
            <div class="bg-white p-6 rounded-lg shadow">
                <h1 class="text-xl font-bold mb-2 text-right text-gray-800">المنتجات الأكثر مبيعا</h1>
                <div class="overflow-x-auto rounded-lg border">
                    <table class="w-full border-collapse text-right" id="productsTable">
                        <thead>
                            <tr class="bg-gray-200">
                                <th class="px-4 py-2 text-center whitespace-nowrap">الصورة</th>
                                <th class="px-4 py-2 text-center whitespace-nowrap">اسم
                                    المنتج</th>
                                <th class="px-4 py-2 text-center whitespace-nowrap">الكمية
                                    المباعة</th>
                                <th class="px-4 py-2 text-center whitespace-nowrap">اجمالي الأرباح</th>
                            </tr>
                        </thead>
                        <tbody id="bestSoldProducts">
                            <!-- Product 1 -->
                            <tr>
                                <td colspan="4" class="text-center">
                                    <div id="loadingAnimation" class="text-blue-500 mt-8 mb-6 items-center" dir="rtl">
                                        <i class="fa-solid fa-spinner fa-spin fa-2x"></i>
                                        <span class="ml-2">تحميل...</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- items low on stock -->
            <div class="bg-white p-6 rounded-lg shadow">
                <h1 class="text-xl font-bold mb-2 text-right text-gray-800">
                    المنتجات القليلة في المخزن</h1>
                <div class="overflow-x-auto rounded-lg border">
                    <table class="w-full border-collapse text-center">
                        <thead>
                            <tr class="bg-gray-200">
                                <th class="px-4 py-2 text-center whitespace-nowrap">اسم
                                    المنتج</th>
                                <th class="px-4 py-2 text-center whitespace-nowrap">رقم
                                    الباركود</th>
                                <th class="px-4 py-2 text-center whitespace-nowrap">الكمية
                                    المتبقية</th>
                                <th class="px-4 py-2 text-center whitespace-nowrap">الحالة</th>
                                <th class="px-4 py-2 text-center whitespace-nowrap"></th>
                            </tr>
                        </thead>
                        <tbody id="lowStockProducts">
                            <!-- Product 2 -->
                            <tr>
                                <td colspan="5" class="text-center">
                                    <div id="loadingAnimation" class="text-blue-500 mt-8 mb-6 items-center" dir="rtl">
                                        <i class="fa-solid fa-spinner fa-spin fa-2x"></i>
                                        <span class="ml-2">تحميل...</span>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    </div>

    <script>
    document.addEventListener("DOMContentLoaded", function() {
        sidebarHandler("vueDashboard");
    })
    </script>
    <script src="JS/dashboard.js"></script>
</body>

</html>