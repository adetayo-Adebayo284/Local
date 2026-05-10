// TransactionDropdown.js
import React, { useRef, useState, useEffect } from "react";
import { findNodeHandle, UIManager, BackHandler } from "react-native";
import TransactionSortHeader from "./TransactionSortHeader";
import DropdownModal from "./DropdownModal";
import {
  TransactionCategories,
  TransactionStatuses,
} from "./TransactionFilterMap";

export default function TransactionDropdown({ onSelect, defaultCategory }) {
  const [modalVisible, setModalVisible] = useState(false);
  const [modalOptions, setModalOptions] = useState([]);
  const [columns, setColumns] = useState(1);
  const [dropdownY, setDropdownY] = useState(0);
  const [activeRef, setActiveRef] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState(
    TransactionCategories.includes(defaultCategory) ? defaultCategory : "All"
  );
  const [selectedStatus, setSelectedStatus] = useState("All Status");

  const categoryRef = useRef(null);
  const statusRef = useRef(null);

  const toggleModal = (ref, options, cols = 1) => {
    if (!ref.current) return;

    if (modalVisible && activeRef === ref) {
      setModalVisible(false);
      setActiveRef(null);
      return;
    }

    if (modalVisible && activeRef !== ref) {
      setModalVisible(false);
      setActiveRef(null);
      return;
    }

    openModal(ref, options, cols);
  };

  const openModal = (ref, options, cols = 1) => {
    const handle = findNodeHandle(ref.current);
    if (!handle) return;

    UIManager.measure(handle, (x, y, width, height, pageX, pageY) => {
      setDropdownY(pageY + height);
      setModalOptions(options);
      setColumns(cols);
      setActiveRef(ref);
      setModalVisible(true);
    });
  };

  useEffect(() => {
    const onBackPress = () => {
      if (modalVisible) {
        setModalVisible(false);
        setActiveRef(null);
        return true;
      }
      return false;
    };

    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      onBackPress
    );

    return () => subscription.remove();
  }, [modalVisible]);

  return (
    <>
      <TransactionSortHeader
        labelTitle={selectedCategory}
        statusTitle={selectedStatus}
        labelRef={categoryRef}
        statusRef={statusRef}
        labelOnPress={() => toggleModal(categoryRef, TransactionCategories, 3)}
        statusOnPress={() => toggleModal(statusRef, TransactionStatuses, 1)}
        labelColor={true}
        statusColor={selectedStatus !== "All Status"}
        activeRef={activeRef}
        modalVisible={modalVisible}
      />

      <DropdownModal
        visible={modalVisible}
        anchorY={dropdownY}
        options={modalOptions}
        columns={columns}
        selected={activeRef === categoryRef ? selectedCategory : selectedStatus}
        onClose={() => {
          setModalVisible(false);
          setActiveRef(null);
        }}
        onSelect={(value) => {
          if (activeRef === categoryRef) {
            setSelectedCategory(value);
          } else if (activeRef === statusRef) {
            setSelectedStatus(value);
          }
          onSelect?.(value);
          setModalVisible(false);
          setActiveRef(null);
        }}
      />
    </>
  );
}
