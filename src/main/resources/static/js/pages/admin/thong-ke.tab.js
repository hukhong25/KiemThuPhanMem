import { ThongKeAPI } from '../../api/thong-ke.api.js';
import { formatMoney, escapeHtml } from '../../config.js';
import { renderEndpointPills } from '../../core/ui.js';

let chartInstance = null;

export async function renderThongKeTab(container) {
    container.innerHTML = `
        <div class="page-header">
            <div>
                <h2 class="page-title">Báo cáo &amp; Thống kê doanh thu</h2>
                <p class="page-subtitle">Tổng hợp doanh thu, đơn hàng, khách hàng và tồn kho sách</p>
            </div>
            ${renderEndpointPills([{ method: 'GET', path: '/baocao_doanhthu' }])}
        </div>
        <div id="tk-body"><div class="card-box empty-state">Đang tải dữ liệu thống kê...</div></div>
    `;

    try {
        const res = await ThongKeAPI.getReport();
        const data = res?.result || {};
        const salesList = data.danhSach || [];
        const stockList = data.thongKeTKT || [];

        document.getElementById('tk-body').innerHTML = `
            <div class="kpi-grid">
                <div class="kpi-card success">
                    <div class="kpi-label">Tổng doanh thu</div>
                    <div class="kpi-value">${formatMoney(data.tongDoanhThu)}</div>
                </div>
                <div class="kpi-card info">
                    <div class="kpi-label">Tổng đơn hàng</div>
                    <div class="kpi-value">${data.tongOonHang ?? 0}</div>
                </div>
                <div class="kpi-card accent">
                    <div class="kpi-label">Tổng sách đã bán</div>
                    <div class="kpi-value">${data.tongSachBan ?? 0}</div>
                </div>
                <div class="kpi-card">
                    <div class="kpi-label">Tổng khách hàng</div>
                    <div class="kpi-value">${data.tongKhachHang ?? 0}</div>
                </div>
            </div>

            <div class="alert-box alert-info">
                <i class="fa-solid fa-trophy"></i> <strong>Sách bán chạy nhất:</strong> ${escapeHtml(data.sachBanMax || 'Chưa có dữ liệu')}
            </div>

            <div class="card-box" style="margin-bottom:1rem;">
                <h3 style="margin:0 0 0.75rem;font-family:var(--font-serif);font-size:1.1rem;color:var(--navy-900);">Biểu đồ doanh thu theo đầu sách</h3>
                <div style="height:260px;"><canvas id="tk-chart"></canvas></div>
            </div>

            <div class="split-layout">
                <div>
                    <h4 style="margin:0 0 0.5rem;color:var(--navy-900);">Thống kê bán hàng (danhSach)</h4>
                    <div class="table-wrap">
                        <table class="data-table">
                            <thead>
                                <tr><th>Tên sách</th><th style="text-align:right;">SL bán</th><th style="text-align:right;">Doanh thu</th></tr>
                            </thead>
                            <tbody>
                                ${
                                    salesList.length
                                        ? salesList
                                              .map(
                                                  (s) => `
                                            <tr>
                                                <td>${escapeHtml(s.tenSach)}</td>
                                                <td style="text-align:right;">${s.soLuongMua ?? 0}</td>
                                                <td style="text-align:right;font-weight:600;">${formatMoney(s.tongTien)}</td>
                                            </tr>`
                                              )
                                              .join('')
                                        : `<tr><td colspan="3" style="text-align:center;color:var(--text-muted);">Chưa có dữ liệu bán hàng</td></tr>`
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
                <div>
                    <h4 style="margin:0 0 0.5rem;color:var(--navy-900);">Thống kê tồn kho (thongKeTKT)</h4>
                    <div class="table-wrap">
                        <table class="data-table">
                            <thead>
                                <tr><th>Tên sách</th><th style="text-align:right;">Tồn kho</th></tr>
                            </thead>
                            <tbody>
                                ${
                                    stockList.length
                                        ? stockList
                                              .map(
                                                  (s) => `
                                            <tr>
                                                <td>${escapeHtml(s.tenSach)}</td>
                                                <td style="text-align:right;font-weight:600;">${s.soLuongCo ?? 0}</td>
                                            </tr>`
                                              )
                                              .join('')
                                        : `<tr><td colspan="2" style="text-align:center;color:var(--text-muted);">Chưa có dữ liệu tồn kho</td></tr>`
                                }
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        `;

        const canvas = document.getElementById('tk-chart');
        if (canvas && window.Chart && salesList.length) {
            if (chartInstance) chartInstance.destroy();
            chartInstance = new window.Chart(canvas, {
                type: 'bar',
                data: {
                    labels: salesList.map((s) => s.tenSach),
                    datasets: [
                        {
                            label: 'Doanh thu (VND)',
                            data: salesList.map((s) => s.tongTien || 0),
                            backgroundColor: '#1e3a5f',
                            borderRadius: 6,
                        },
                    ],
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: { legend: { display: false } },
                },
            });
        }
    } catch (err) {
        document.getElementById('tk-body').innerHTML = `
            <div class="alert-box alert-danger">Không thể tải báo cáo (HTTP ${err.status || 'ERR'}): ${escapeHtml(err.message)}</div>`;
    }
}
