import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { ConversationList } from "@/components/messages/ConversationList";
import { NewMessageDialog } from "@/components/messages/NewMessageDialog";
import { useConversations } from "@/hooks/useMessages";
import { Search } from "lucide-react";

export default function Messages() {
  const [search, setSearch] = useState("");
  const { data: conversations, isLoading } = useConversations();

  const filteredConversations = conversations?.filter((conv) =>
    conv.partnerProfile?.display_name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <AppLayout
      title="Messages"
      description="Your conversations"
      headerActions={<NewMessageDialog />}
    >
      <div className="flex flex-col h-[calc(100vh-12rem)] sm:h-auto">
        {/* Search Bar */}
        <div className="relative mb-4">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 min-h-[44px]"
          />
        </div>

        {/* Conversations List */}
        <div className="flex-1 border rounded-lg bg-card overflow-hidden">
          <ConversationList
            conversations={filteredConversations || []}
            isLoading={isLoading}
          />
        </div>
      </div>
    </AppLayout>
  );
}
