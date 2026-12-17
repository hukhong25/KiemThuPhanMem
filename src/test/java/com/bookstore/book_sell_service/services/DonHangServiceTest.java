package com.bookstore.book_sell_service.services;

import com.bookstore.book_sell_service.dto.request.DonHang.DonHangCreate;
import com.bookstore.book_sell_service.dto.responses.DHResponse;
import com.bookstore.book_sell_service.mapper.DonHangMapper;
import com.bookstore.book_sell_service.mapper.UserMapper;
import com.bookstore.book_sell_service.mapper.entity.*;
import com.bookstore.book_sell_service.repositories.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Kiểm thử hộp trắng (White-box Testing) cho module Đơn hàng - DonHangService.createDonHang()
 * Người thực hiện: Nguyễn Văn Mạnh - MSV: 2023604645 (Administrator & Analyst)
 * Tiêu chí bao phủ: Basis Path Testing (V(G)=7), Statement Coverage (C0), Branch Coverage (C1)
 */
@ExtendWith(MockitoExtension.class)
public class DonHangServiceTest {

    @Mock AuthenticationService authenticationService;
    @Mock KhachHangRepository khachHangRepository;
    @Mock ChiTietGioHangRepository chiTietGioHangRepository;
    @Mock DonHangMapper donHangMapper;
    @Mock GiamGiaRepository giamGiaRepository;
    @Mock NhanVienRepository nhanVienRepository;
    @Mock QuanHuyenRepository quanHuyenRepository;
    @Mock PTTTRepository ptttRepository;
    @Mock DonHangRepository donHangRepository;
    @Mock ChiTietDHRepository chiTietDHRepository;
    @Mock GioHangRepository gioHangRepository;
    @Mock UserMapper userMapper;

    @InjectMocks
    DonHangService donHangService;

    private KhachHang mockKhachHang;
    private GioHang mockGioHang;
    private Sach mockSach;
    private ChiTietGioHang mockChiTiet;

    @BeforeEach
    void setUp() {
        mockKhachHang = new KhachHang();
        mockKhachHang.setUserName("manh_test");

        mockSach = new Sach();
        mockSach.setMaSach(101L);
        mockSach.setTenSach("Kỹ nghệ phần mềm");
        mockSach.setDonGia(100000.0);

        mockChiTiet = new ChiTietGioHang();
        mockChiTiet.setId(new ChiTietGioHangId(1L, 101L));
        mockChiTiet.setSach(mockSach);
        mockChiTiet.setSoLuongMua(2); // Tổng: 200,000

        mockGioHang = new GioHang();
        mockGioHang.setMaGioHang(1L);
        mockGioHang.setChiTietGioHangList(new ArrayList<>(List.of(mockChiTiet)));
        mockKhachHang.setGioHang(mockGioHang);
    }

    @Test
    @DisplayName("WB_ORD_01: Giỏ hàng bị null -> ném ngoại lệ 'Giỏ hàng rỗng'")
    void createDonHang_GioHangNull_ThrowsException() {
        // Given - Path 1: (1) -> (2)
        mockKhachHang.setGioHang(null);
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);

        DonHangCreate request = DonHangCreate.builder().build();

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> donHangService.createDonHang(request));
        assertEquals("Giỏ hàng rỗng", ex.getMessage());
    }

    @Test
    @DisplayName("WB_ORD_02: Giỏ hàng có danh sách chi tiết rỗng -> ném ngoại lệ 'Giỏ hàng rỗng'")
    void createDonHang_GioHangListEmpty_ThrowsException() {
        // Given - Path 2: (1) -> (3) -> (2)
        mockGioHang.setChiTietGioHangList(new ArrayList<>());
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);

        DonHangCreate request = DonHangCreate.builder().build();

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> donHangService.createDonHang(request));
        assertEquals("Giỏ hàng rỗng", ex.getMessage());
    }

    @Test
    @DisplayName("WB_ORD_03: Tạo đơn hàng thành công không sử dụng mã giảm giá")
    void createDonHang_NoVoucher_Success() {
        // Given - Path 3: (1) -> (3) -> (4) -> (5) -> (13) -> (14)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);

        DonHangCreate request = DonHangCreate.builder()
                .maGiamGia(null)
                .phiGiaoHang(30000.0)
                .maQuanHuyen(1L)
                .maPTTT(1L)
                .build();

        when(quanHuyenRepository.findById(1L)).thenReturn(Optional.of(new QuanHuyen()));
        when(ptttRepository.findById(1L)).thenReturn(Optional.of(new PhuongThucThanhToan()));

        DonHang mockDonHang = new DonHang();
        mockDonHang.setMaDonHang(1L);
        when(donHangMapper.toDonHang(request)).thenReturn(mockDonHang);
        when(donHangRepository.save(any(DonHang.class))).thenReturn(mockDonHang);

        DHResponse mockResponse = DHResponse.builder().maDonHang(1L).tongTien(230000.0).build();
        when(donHangMapper.togetDH(mockDonHang)).thenReturn(mockResponse);

        // When
        DHResponse response = donHangService.createDonHang(request);

        // Then
        assertNotNull(response);
        assertEquals(230000.0, response.getTongTien());
        verify(giamGiaRepository, never()).findById(any());
        verify(donHangRepository, times(2)).save(any(DonHang.class));
    }

    @Test
    @DisplayName("WB_ORD_04: Mã giảm giá không tồn tại trong hệ thống -> ném ngoại lệ")
    void createDonHang_VoucherNotExisted_ThrowsException() {
        // Given - Path 4: (1) -> (3) -> (4) -> (5) -> (6) -> (7)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);

        DonHangCreate request = DonHangCreate.builder()
                .maGiamGia(999L)
                .phiGiaoHang(30000.0)
                .build();

        when(giamGiaRepository.findById(999L)).thenReturn(Optional.empty());

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> donHangService.createDonHang(request));
        assertEquals("Mã giảm giá không tồn tại", ex.getMessage());
    }

    @Test
    @DisplayName("WB_ORD_05: Mã giảm giá đã hết hạn sử dụng -> ném ngoại lệ")
    void createDonHang_VoucherExpired_ThrowsException() {
        // Given - Path 5: (1) -> (3) -> (4) -> (5) -> (6) -> (8) -> (12)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);

        DonHangCreate request = DonHangCreate.builder()
                .maGiamGia(888L)
                .phiGiaoHang(30000.0)
                .build();

        GiamGia expiredVoucher = GiamGia.builder()
                .maGiamGia(888L)
                .ngayBatDau(LocalDate.now().minusDays(10))
                .ngayKetThuc(LocalDate.now().minusDays(1)) // Đã hết hạn
                .chietKhau(20.0)
                .build();

        when(giamGiaRepository.findById(888L)).thenReturn(Optional.of(expiredVoucher));

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> donHangService.createDonHang(request));
        assertEquals("Mã giảm giá đã hết hạn hoặc chưa bắt đầu.", ex.getMessage());
    }

    @Test
    @DisplayName("WB_ORD_06: Đơn hàng chưa đạt giá trị tối thiểu của mã giảm giá -> ném ngoại lệ")
    void createDonHang_BelowMinOrder_ThrowsException() {
        // Given - Path 6: (1) -> (3) -> (4) -> (5) -> (6) -> (8) -> (9) -> (11)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);

        DonHangCreate request = DonHangCreate.builder()
                .maGiamGia(777L)
                .phiGiaoHang(30000.0)
                .build();

        // Tổng tiền hiện tại là 200,000, yêu cầu tối thiểu là 500,000
        GiamGia highThresholdVoucher = GiamGia.builder()
                .maGiamGia(777L)
                .ngayBatDau(LocalDate.now().minusDays(2))
                .ngayKetThuc(LocalDate.now().plusDays(2))
                .donHangToiThieu(500000.0)
                .chietKhau(15.0)
                .build();

        when(giamGiaRepository.findById(777L)).thenReturn(Optional.of(highThresholdVoucher));

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> donHangService.createDonHang(request));
        assertTrue(ex.getMessage().contains("Đơn hàng chưa đạt giá trị tối thiểu"));
    }

    @Test
    @DisplayName("WB_ORD_07: Áp dụng mã giảm giá hợp lệ thành công -> tính chiết khấu chính xác")
    void createDonHang_ValidVoucher_Success() {
        // Given - Path 7: (1) -> (3) -> (4) -> (5) -> (6) -> (8) -> (9) -> (10) -> (13) -> (14)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);

        DonHangCreate request = DonHangCreate.builder()
                .maGiamGia(10L)
                .phiGiaoHang(20000.0)
                .maQuanHuyen(1L)
                .maPTTT(1L)
                .build();

        when(quanHuyenRepository.findById(1L)).thenReturn(Optional.of(new QuanHuyen()));
        when(ptttRepository.findById(1L)).thenReturn(Optional.of(new PhuongThucThanhToan()));

        // Tổng tiền sách: 200,000. Giảm 10% = còn 180,000. Cộng ship 20,000 = 200,000
        GiamGia validVoucher = GiamGia.builder()
                .maGiamGia(10L)
                .ngayBatDau(LocalDate.now().minusDays(1))
                .ngayKetThuc(LocalDate.now().plusDays(5))
                .donHangToiThieu(100000.0)
                .chietKhau(10.0)
                .build();

        when(giamGiaRepository.findById(10L)).thenReturn(Optional.of(validVoucher));

        DonHang mockDonHang = new DonHang();
        mockDonHang.setMaDonHang(2L);
        when(donHangMapper.toDonHang(request)).thenReturn(mockDonHang);
        when(donHangRepository.save(any(DonHang.class))).thenReturn(mockDonHang);

        DHResponse mockResponse = DHResponse.builder().maDonHang(2L).tongTien(200000.0).build();
        when(donHangMapper.togetDH(mockDonHang)).thenReturn(mockResponse);

        // When
        DHResponse response = donHangService.createDonHang(request);

        // Then
        assertNotNull(response);
        assertEquals(200000.0, response.getTongTien());
        verify(donHangRepository, times(2)).save(any(DonHang.class));
    }
}
