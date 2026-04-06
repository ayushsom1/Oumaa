import { useAppStore, type InvitationNotification } from "../store";

// Reset store between tests
beforeEach(() => {
  useAppStore.setState({
    user: null,
    appRole: "user",
    subscribedRoomTypes: [],
    pendingNotifications: [],
  });
});

describe("useAppStore", () => {
  describe("initial state", () => {
    it("has null user", () => {
      expect(useAppStore.getState().user).toBeNull();
    });

    it("has 'user' as default appRole", () => {
      expect(useAppStore.getState().appRole).toBe("user");
    });

    it("has empty subscribedRoomTypes", () => {
      expect(useAppStore.getState().subscribedRoomTypes).toEqual([]);
    });

    it("has empty pendingNotifications", () => {
      expect(useAppStore.getState().pendingNotifications).toEqual([]);
    });
  });

  describe("setUser", () => {
    it("sets user to a value", () => {
      const mockUser = { id: "user-1", email: "test@example.com" } as never;
      useAppStore.getState().setUser(mockUser);
      expect(useAppStore.getState().user).toEqual(mockUser);
    });

    it("sets user to null", () => {
      const mockUser = { id: "user-1" } as never;
      useAppStore.getState().setUser(mockUser);
      useAppStore.getState().setUser(null);
      expect(useAppStore.getState().user).toBeNull();
    });
  });

  describe("setAppRole", () => {
    it("sets appRole to admin", () => {
      useAppStore.getState().setAppRole("admin");
      expect(useAppStore.getState().appRole).toBe("admin");
    });

    it("sets appRole to user", () => {
      useAppStore.getState().setAppRole("admin");
      useAppStore.getState().setAppRole("user");
      expect(useAppStore.getState().appRole).toBe("user");
    });
  });

  describe("setSubscribedRoomTypes", () => {
    it("sets subscribed room types", () => {
      useAppStore.getState().setSubscribedRoomTypes(["me", "us"]);
      expect(useAppStore.getState().subscribedRoomTypes).toEqual(["me", "us"]);
    });

    it("replaces previous room types", () => {
      useAppStore.getState().setSubscribedRoomTypes(["me"]);
      useAppStore.getState().setSubscribedRoomTypes(["coach"]);
      expect(useAppStore.getState().subscribedRoomTypes).toEqual(["coach"]);
    });
  });

  describe("addNotification", () => {
    const notification: InvitationNotification = {
      id: "notif-1",
      token: "token-abc",
      room_id: "room-1",
      room_name: "Test Room",
      inviter_email: "inviter@example.com",
    };

    it("adds a notification", () => {
      useAppStore.getState().addNotification(notification);
      expect(useAppStore.getState().pendingNotifications).toHaveLength(1);
      expect(useAppStore.getState().pendingNotifications[0]).toEqual(notification);
    });

    it("deduplicates notifications by id", () => {
      useAppStore.getState().addNotification(notification);
      useAppStore.getState().addNotification(notification);
      expect(useAppStore.getState().pendingNotifications).toHaveLength(1);
    });

    it("adds different notifications", () => {
      const notification2: InvitationNotification = {
        id: "notif-2",
        token: "token-def",
        room_id: "room-2",
        room_name: "Another Room",
        inviter_email: "other@example.com",
      };
      useAppStore.getState().addNotification(notification);
      useAppStore.getState().addNotification(notification2);
      expect(useAppStore.getState().pendingNotifications).toHaveLength(2);
    });
  });

  describe("removeNotification", () => {
    it("removes a notification by id", () => {
      const notification: InvitationNotification = {
        id: "notif-1",
        token: "token-abc",
        room_id: "room-1",
        room_name: "Test Room",
        inviter_email: "inviter@example.com",
      };
      useAppStore.getState().addNotification(notification);
      useAppStore.getState().removeNotification("notif-1");
      expect(useAppStore.getState().pendingNotifications).toHaveLength(0);
    });

    it("does not affect other notifications", () => {
      const n1: InvitationNotification = {
        id: "notif-1",
        token: "t1",
        room_id: "r1",
        room_name: "Room 1",
        inviter_email: "a@b.com",
      };
      const n2: InvitationNotification = {
        id: "notif-2",
        token: "t2",
        room_id: "r2",
        room_name: "Room 2",
        inviter_email: "c@d.com",
      };
      useAppStore.getState().addNotification(n1);
      useAppStore.getState().addNotification(n2);
      useAppStore.getState().removeNotification("notif-1");
      expect(useAppStore.getState().pendingNotifications).toHaveLength(1);
      expect(useAppStore.getState().pendingNotifications[0].id).toBe("notif-2");
    });

    it("is a no-op when id does not exist", () => {
      const notification: InvitationNotification = {
        id: "notif-1",
        token: "t1",
        room_id: "r1",
        room_name: "Room 1",
        inviter_email: "a@b.com",
      };
      useAppStore.getState().addNotification(notification);
      useAppStore.getState().removeNotification("nonexistent");
      expect(useAppStore.getState().pendingNotifications).toHaveLength(1);
    });
  });
});
