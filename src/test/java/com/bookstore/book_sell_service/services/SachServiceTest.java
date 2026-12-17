package com.bookstore.book_sell_service.services;

import com.bookstore.book_sell_service.dto.request.Sach.SachCreationalRequest;
import com.bookstore.book_sell_service.dto.responses.SachResponse;
import com.bookstore.book_sell_service.mapper.SachMapper;
import com.bookstore.book_sell_service.mapper.TacGiaMapper;
import com.bookstore.book_sell_service.mapper.entity.LoaiSach;
import com.bookstore.book_sell_service.mapper.entity.NhaXuatBan;
import com.bookstore.book_sell_service.mapper.entity.Sach;
import com.bookstore.book_sell_service.mapper.entity.TacGia;
import com.bookstore.book_sell_service.repositories.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

/**
 * Kiểm thử hộp trắng (White-box Testing) cho module Quản lý Sách - SachService.createSach()
 * Người thực hiện: Đàm Minh Hiếu - MSV: 2023604325 (Planner & Tester)
 * Tiêu chí bao phủ: Basis Path Testing (V(G)=4), Statement Coverage (C0), Branch Coverage (C1)
 */
@ExtendWith(MockitoExtension.class)
public class SachServiceTest {

    @Mock TacGiaMapper tacGiaMapper;
    @Mock SachRepository sachRepository;
    @Mock SachMapper sachMapper;
    @Mock TacGiaRepository tacGiaRepository;
    @Mock TheLoaiRepository theLoaiRepository;
    @Mock NhaXuatBanRepository nhaXuatBanRepository;
    @Mock SearchSyncService searchSyncService;
    @Mock DanhGiaRepository danhGiaRepository;

    @InjectMocks
    SachService sachService;

    private SachCreationalRequest request;
    private NhaXuatBan mockNXB;
    private LoaiSach mockLoaiSach;

    @BeforeEach
    void setUp() {
        mockNXB = new NhaXuatBan();
        mockNXB.setMaNXB(1L);
        mockNXB.setTenNXB("NXB Giáo Dục");

        mockLoaiSach = new LoaiSach();
        mockLoaiSach.setMaLoai(1L);
        mockLoaiSach.setTenLoai("Công nghệ thông tin");

        request = SachCreationalRequest.builder()
                .tenSach("Lập trình Java căn bản")
                .donGia(85000.0)
                .soLuongCo(50)
                .khoHang("KHO_HA_NOI")
                .nhaXuatBan(mockNXB)
                .loaiSach(mockLoaiSach)
                .tacGiaIds(Set.of(1L))
                .build();
    }

    @Test
    @DisplayName("WB_BOOK_01: Tên sách đã tồn tại trong CSDL -> ném ngoại lệ 'Da co sach nay'")
    void createSach_DuplicateTitle_ThrowsException() {
        // Given - Path 1: (1) -> (2)
        when(sachRepository.existsByTenSach(request.getTenSach())).thenReturn(true);

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> sachService.createSach(request));
        assertEquals("Da co sach nay", ex.getMessage());
        verify(sachRepository, never()).save(any());
        verify(searchSyncService, never()).syncSach(any());
    }

    @Test
    @DisplayName("WB_BOOK_02: Nhà xuất bản không tồn tại trong hệ thống -> ném ngoại lệ")
    void createSach_NxbNotFound_ThrowsException() {
        // Given - Path 2: (1) -> (3) -> (4)
        when(sachRepository.existsByTenSach(request.getTenSach())).thenReturn(false);
        Sach sachEntity = new Sach();
        when(sachMapper.toSach(request)).thenReturn(sachEntity);
        when(nhaXuatBanRepository.findById(1L)).thenReturn(Optional.empty());

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> sachService.createSach(request));
        assertEquals("Khong thay ma loai", ex.getMessage());
        verify(sachRepository, never()).save(any());
    }

    @Test
    @DisplayName("WB_BOOK_03: Thể loại sách không tồn tại trong hệ thống -> ném ngoại lệ")
    void createSach_LoaiSachNotFound_ThrowsException() {
        // Given - Path 3: (1) -> (3) -> (5) -> (6)
        when(sachRepository.existsByTenSach(request.getTenSach())).thenReturn(false);
        Sach sachEntity = new Sach();
        when(sachMapper.toSach(request)).thenReturn(sachEntity);
        when(nhaXuatBanRepository.findById(1L)).thenReturn(Optional.of(mockNXB));
        when(theLoaiRepository.findById(1L)).thenReturn(Optional.empty());

        // When & Then
        RuntimeException ex = assertThrows(RuntimeException.class, () -> sachService.createSach(request));
        assertEquals("Khong thay ma loai", ex.getMessage());
        verify(sachRepository, never()).save(any());
    }

    @Test
    @DisplayName("WB_BOOK_04: Thông tin hợp lệ -> lưu sách thành công và đồng bộ tìm kiếm Elasticsearch")
    void createSach_ValidRequest_Success() {
        // Given - Path 4: (1) -> (3) -> (5) -> (7) -> (8) -> (9)
        when(sachRepository.existsByTenSach(request.getTenSach())).thenReturn(false);
        Sach sachEntity = new Sach();
        when(sachMapper.toSach(request)).thenReturn(sachEntity);
        when(nhaXuatBanRepository.findById(1L)).thenReturn(Optional.of(mockNXB));
        when(theLoaiRepository.findById(1L)).thenReturn(Optional.of(mockLoaiSach));

        TacGia mockTacGia = new TacGia();
        mockTacGia.setMaTG(1L);
        mockTacGia.setTenTG("Tác giả A");
        when(tacGiaRepository.findAllById(request.getTacGiaIds())).thenReturn(List.of(mockTacGia));

        Sach savedSach = new Sach();
        savedSach.setMaSach(1001L);
        savedSach.setTenSach(request.getTenSach());
        when(sachRepository.save(sachEntity)).thenReturn(savedSach);

        SachResponse expectedResponse = SachResponse.builder()
                .maSach(1001L)
                .tenSach(request.getTenSach())
                .donGia(85000.0)
                .build();
        when(sachMapper.toSachResponse(savedSach)).thenReturn(expectedResponse);

        // When
        SachResponse actualResponse = sachService.createSach(request);

        // Then
        assertNotNull(actualResponse);
        assertEquals(1001L, actualResponse.getMaSach());
        assertEquals("Lập trình Java căn bản", actualResponse.getTenSach());
        verify(sachRepository, times(1)).save(sachEntity);
        verify(searchSyncService, times(1)).syncSach(1001L);
    }
}
