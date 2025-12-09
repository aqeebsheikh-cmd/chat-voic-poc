import { Eye } from "lucide-react";
import IconButton from "../common/IconButton";
import Badge from "../common/Badge";
import { useTheme, useTeam } from "../../context/AppContext";

export default function TeamComposition() {
  const { primaryColor } = useTheme();
  const { teamMembers } = useTeam();

  // Filter out team lead and sort remaining members by display_order or name
  const onlyMembers = [...teamMembers]
    .filter((member) => !member.is_team_lead)
    .sort((a, b) => {
      // Sort by display_order
      const orderA = parseInt(a.display_order) || 0;
      const orderB = parseInt(b.display_order) || 0;
      if (orderA !== orderB) return orderA - orderB;
    });

  const leadMember = teamMembers.find((member) => member.is_team_lead);

  return (
    <section
      className="bg-white rounded-[25px] p-3 pl-4 sm:pl-5 shadow-sm border border-gray-300 flex flex-col overflow-hidden min-h-0"
      style={{ flex: "0 0 40%" }}
      role="region"
      aria-label="Team composition"
    >
      <div className="flex items-center justify-between mb-2 sm:mb-3">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900">
          Team samenstelling
        </h2>
        <IconButton icon={Eye} size="md" aria-label="View team details" />
      </div>

      <div className="flex-1 overflow-y-auto flex flex-col gap-1">
        {leadMember && (
          <div key={leadMember.id} className="relative pl-3 sm:pl-4">
            <Badge
              icon={leadMember.icon}
              active={leadMember.is_team_lead}
              variant="default"
              aria-label={`${leadMember.name}, Team lead`}
            >
              {leadMember.name}
            </Badge>
          </div>
        )}
        {teamMembers.length === 0 ? (
          <div className="text-center text-sm text-gray-500 py-4" role="status">
            No team members yet
          </div>
        ) : (
          <div
            className="border-l-2 ml-3 sm:ml-4"
            style={{ borderColor: `${primaryColor}` }}
            role="list"
            aria-label="Team members"
          >
            {onlyMembers.map((member, idx) => (
              <div
                key={member.id}
                className="relative pl-2.5 sm:pl-3 mb-1"
                role="listitem"
              >
                <Badge
                  icon={member.icon}
                  active={member.is_team_lead}
                  variant="default"
                  aria-label={`${member.name}, Team member`}
                >
                  {member.name}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
