package com.bookstore.book_sell_service.services;

import com.bookstore.book_sell_service.dto.request.GioHang.GioHangUpdate;
import com.bookstore.book_sell_service.mapper.entity.ChiTietGioHang;
import com.bookstore.book_sell_service.mapper.entity.GioHang;
import com.bookstore.book_sell_service.mapper.entity.KhachHang;
import com.bookstore.book_sell_service.mapper.entity.Sach;
import com.bookstore.book_sell_service.repositories.ChiTietGioHangRepository;
import com.bookstore.book_sell_service.repositories.GioHangRepository;
import com.bookstore.book_sell_service.repositories.KhachHangRepository;
import com.bookstore.book_sell_service.repositories.SachRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Kiểm thử hộp trắng (White-box Testing) cho module Giỏ hàng - GioHangService.updateSoLuong()
 * Người thực hiện: Đỗ Đức Thụ - MSV: 2023602619 (Supporter & Presenter)
 * Tiêu chí bao phủ: Basis Path Testing (V(G)=5), Statement Coverage (C0), Branch Coverage (C1)
 */
@ExtendWith(MockitoExtension.class)
public class GioHangServiceTest {

    @Mock GioHangRepository gioHangRepository;
    @Mock ChiTietGioHangRepository chiTietGioHangRepository;
    @Mock KhachHangRepository khachHangRepository;
    @Mock SachRepository sachRepository;
    @Mock AuthenticationService authenticationService;

    @InjectMocks
    GioHangService gioHangService;

    private KhachHang mockKhachHang;
    private GioHang mockGioHang;
    private Sach mockSach;
    private ChiTietGioHang mockChiTiet;

    @BeforeEach
    void setUp() {
        mockKhachHang = new KhachHang();
        mockKhachHang.setUserName("thu_test");

        mockSach = new Sach();
        mockSach.setMaSach(55L);
        mockSach.setTenSach("Thiết kế hướng đối tượng");

        mockGioHang = new GioHang();
        mockGioHang.setMaGioHang(10L);

        mockChiTiet = new ChiTietGioHang();
        mockChiTiet.setGioHang(mockGioHang);
        mockChiTiet.setSach(mockSach);
        mockChiTiet.setSoLuongMua(2);
    }

    @Test
    @DisplayName("WB_CART_01: Sách cần cập nhật không tồn tại trong hệ thống -> ném ngoại lệ")
    void updateSoLuong_SachNotFound_ThrowsException() {
        // Given - Path 1: (1) -> (2)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);
        when(sachRepository.findById(55L)).thenReturn(Optional.empty());

        GioHangUpdate updateRequest = GioHangUpdate.builder()
                .maSach(55L)
                .action("INCREASE")
                .build();

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> gioHangService.updateSoLuong(updateRequest));
        assertEquals("Loi ko tim thay sach", ex.getMessage());
    }

    @Test
    @DisplayName("WB_CART_02: Giỏ hàng của người dùng không tìm thấy -> ném ngoại lệ")
    void updateSoLuong_GioHangNotFound_ThrowsException() {
        // Given - Path 2: (1) -> (3) -> (4)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);
        when(sachRepository.findById(55L)).thenReturn(Optional.of(mockSach));
        when(gioHangRepository.findByKhachHang_UserName("thu_test")).thenReturn(Optional.empty());

        GioHangUpdate updateRequest = GioHangUpdate.builder()
                .maSach(55L)
                .action("INCREASE")
                .build();

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> gioHangService.updateSoLuong(updateRequest));
        assertEquals("Ko tim thay gio hang", ex.getMessage());
    }

    @Test
    @DisplayName("WB_CART_03: Sách không có trong giỏ hàng -> ném ngoại lệ")
    void updateSoLuong_ChiTietNotFound_ThrowsException() {
        // Given - Path 3: (1) -> (3) -> (5) -> (6)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);
        when(sachRepository.findById(55L)).thenReturn(Optional.of(mockSach));
        when(gioHangRepository.findByKhachHang_UserName("thu_test")).thenReturn(Optional.of(mockGioHang));
        when(chiTietGioHangRepository.findByGioHangAndSach(mockGioHang, mockSach)).thenReturn(Optional.empty());

        GioHangUpdate updateRequest = GioHangUpdate.builder()
                .maSach(55L)
                .action("INCREASE")
                .build();

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> gioHangService.updateSoLuong(updateRequest));
        assertEquals("Ko tim thay ", ex.getMessage());
    }

    @Test
    @DisplayName("WB_CART_04: Action INCREASE -> tăng số lượng mua lên 1 đơn vị")
    void updateSoLuong_ActionIncrease_Success() {
        // Given - Path 4: (1) -> (3) -> (5) -> (7) -> (8)
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);
        when(sachRepository.findById(55L)).thenReturn(Optional.of(mockSach));
        when(gioHangRepository.findByKhachHang_UserName("thu_test")).thenReturn(Optional.of(mockGioHang));
        when(chiTietGioHangRepository.findByGioHangAndSach(mockGioHang, mockSach)).thenReturn(Optional.of(mockChiTiet));

        GioHangUpdate updateRequest = GioHangUpdate.builder()
                .maSach(55L)
                .action("INCREASE")
                .build();

        // When
        gioHangService.updateSoLuong(updateRequest);

        // Then
        assertEquals(3, mockChiTiet.getSoLuongMua());
        verify(chiTietGioHangRepository, never()).deleteByGioHangAndSach(any(), any());
    }

    @Test
    @DisplayName("WB_CART_05: Action DECREASE khi số lượng > 1 -> giảm số lượng mua và lưu lại")
    void updateSoLuong_ActionDecrease_GreaterThanOne_Success() {
        // Given - Path 5a: (1) -> (3) -> (5) -> (7) -> (9) -> (10)
        mockChiTiet.setSoLuongMua(3);
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);
        when(sachRepository.findById(55L)).thenReturn(Optional.of(mockSach));
        when(gioHangRepository.findByKhachHang_UserName("thu_test")).thenReturn(Optional.of(mockGioHang));
        when(chiTietGioHangRepository.findByGioHangAndSach(mockGioHang, mockSach)).thenReturn(Optional.of(mockChiTiet));

        GioHangUpdate updateRequest = GioHangUpdate.builder()
                .maSach(55L)
                .action("DECREASE")
                .build();

        // When
        gioHangService.updateSoLuong(updateRequest);

        // Then
        assertEquals(2, mockChiTiet.getSoLuongMua());
        verify(chiTietGioHangRepository, times(1)).save(mockChiTiet);
        verify(chiTietGioHangRepository, never()).deleteByGioHangAndSach(any(), any());
    }

    @Test
    @DisplayName("WB_CART_06: Action DECREASE khi số lượng <= 1 -> xóa sản phẩm khỏi giỏ hàng")
    void updateSoLuong_ActionDecrease_EqualOne_DeletesItem() {
        // Given - Path 5b: (1) -> (3) -> (5) -> (7) -> (9) -> (11)
        mockChiTiet.setSoLuongMua(1);
        when(authenticationService.khachHang()).thenReturn(mockKhachHang);
        when(sachRepository.findById(55L)).thenReturn(Optional.of(mockSach));
        when(gioHangRepository.findByKhachHang_UserName("thu_test")).thenReturn(Optional.of(mockGioHang));
        when(chiTietGioHangRepository.findByGioHangAndSach(mockGioHang, mockSach)).thenReturn(Optional.of(mockChiTiet));

        GioHangUpdate updateRequest = GioHangUpdate.builder()
                .maSach(55L)
                .action("DECREASE")
                .build();

        // When
        gioHangService.updateSoLuong(updateRequest);

        // Then
        verify(chiTietGioHangRepository, times(1)).deleteByGioHangAndSach(mockGioHang, mockSach);
        verify(chiTietGioHangRepository, never()).save(any());
    }
}
