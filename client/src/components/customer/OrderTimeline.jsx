import { CheckCircle2, Circle } from "lucide-react";
import { cn, formatDate, orderSteps } from "@/lib/utils";

// pending -> processing -> shipped -> delivered
const OrderTimeline = ({ order }) => {
  const currentStep = orderSteps.indexOf(order.status);
  const dateOf = (status) => order.statusHistory?.find((item) => item.status === status)?.at;

  return (
    <ol className="grid grid-cols-4 gap-2" aria-label="Order progress">
      {orderSteps.map((step, index) => (
        <li key={step} className="text-center">
          <div
            className={cn(
              "mx-auto mb-1 grid size-8 place-items-center rounded-full",
              index <= currentStep ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground",
            )}
          >
            {index <= currentStep ? <CheckCircle2 size={18} /> : <Circle size={18} />}
          </div>
          <p className={cn("text-xs font-semibold capitalize", index > currentStep && "text-muted-foreground")}>{step}</p>
          {dateOf(step) && <p className="text-[0.65rem] text-muted-foreground">{formatDate(dateOf(step))}</p>}
        </li>
      ))}
    </ol>
  );
};

export default OrderTimeline;
